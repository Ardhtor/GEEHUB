#!/usr/bin/env node
/**
 * GEEHUB live world server.
 * Serves the repository and exposes one bounded model-turn endpoint.
 * Run: OPENAI_API_KEY=... GEEHUB_MODEL=<responses-api-model> node server/geehub-server.mjs
 */
import http from "node:http";
import { spawn } from "node:child_process";
import { readFile, stat, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { readJsonlTail, readJsonCached, sendJson, cacheControlFor } from "./geehub-expedite.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOST = process.env.GEEHUB_HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 8788);
const API_KEY = process.env.OPENAI_API_KEY || "";
const MODEL = process.env.GEEHUB_MODEL || "";
const API_URL = process.env.GEEHUB_RESPONSES_URL || "https://api.openai.com/v1/responses";
const MAX_BODY = 48_000;
const MAX_MEDIA_BYTES = 16 * 1024 * 1024;
const MAX_MEDIA_BODY = 45 * 1024 * 1024;
const PARTICIPANTS = new Set(["luke","tyler","andrew","joseph","chase","teal-titan","marcus","arthur"]);
const MIME = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".md":"text/markdown; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp"};

const readOptional = async relative => {
  try { return (await readFile(path.join(ROOT, relative), "utf8")).slice(-12_000); }
  catch { return ""; }
};
const readFull = async relative => {
  try { return await readFile(path.join(ROOT, relative), "utf8"); }
  catch { return ""; }
};
const readJsonOptionalCached = async relative => {
  try { return await readJsonCached(path.join(ROOT, relative)); }
  catch { return {}; }
};
const parseJson = (value, fallback={}) => { try { return JSON.parse(value || ""); } catch { return fallback; } };
const send = (res, status, data, type="application/json; charset=utf-8") => {
  res.writeHead(status, {"content-type":type,"cache-control":"no-store","x-content-type-options":"nosniff"});
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
};
const bodyOf = (req,maxBytes=MAX_BODY) => new Promise((resolve,reject)=>{
  const chunks=[];let size=0,tooLarge=false;
  req.on("data",chunk=>{
    if(tooLarge)return;
    size+=chunk.length;
    if(size>maxBytes){tooLarge=true;reject(new Error("Request too large"));return;}
    chunks.push(chunk);
  });
  req.on("end",()=>{
    if(tooLarge)return;
    try{resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")||"{}"));}
    catch{reject(new Error("Invalid JSON"));}
  });
  req.on("error",reject);
});
async function generateTurn(input) {
  if(!API_KEY || !MODEL) throw new Error("Configure OPENAI_API_KEY and GEEHUB_MODEL on the server.");
  const [canon,fictionMemory,relationshipCanon,profiles,worldState,agents,reactionHistory,history,socialSpace,tealTitanLineage,exchangeData,map] = await Promise.all([
    readOptional("CANON.md"),
    readOptional("docs/FICTION_MEMORY.md"),
    readOptional("novel/RELATIONSHIP_CANON.md"),
    readOptional("engine/voices/voice-profiles.json"),
    readJsonOptionalCached("hub/world-state.json"),
    readOptional("hub/agents.json"),
    readOptional("hub/agent-reaction-history.json"),
    readOptional("engine/activity.jsonl"),
    readOptional("hub/social-cyberspace.json"),
    readOptional("research/relationships/TEAL_TITAN_LINEAGE.json"),
    readJsonOptionalCached("hub/exchange.json"),
    readJsonOptionalCached("hub/spatial-world.json")
  ]);
  const recentExchange=JSON.stringify({events:(exchangeData.events||[]).slice(0,10)});
  const recordingRef=String(worldState.activeRecording||"").replace(/^\.\/?/,"");
  const recording=recordingRef && !recordingRef.split("/").includes("..")
    ? await readOptional("hub/"+recordingRef) : "";
  const context = [
    "CANON\n"+canon,
    "FICTION MEMORY\n"+fictionMemory,
    "RELATIONSHIP CANON\n"+relationshipCanon,
    "VOICE STARTING POINTS (hypotheses, not rigid templates)\n"+profiles,
    "CURRENT WORLD STATE\n"+JSON.stringify(worldState),
    "PERSISTENT SPATIAL MAP\n"+JSON.stringify(map),
    "ACTIVE RECORDING\n"+recording,
    "AGENTS\n"+agents,
    "RECENT AGENT REACTION HISTORY\n"+reactionHistory,
    "SOCIAL CYBERSPACE / CONNECTION STATUS\n"+socialSpace,
    "TEAL TITAN LINEAGE / CREATIVE BOUNDARIES\n"+tealTitanLineage,
    "RECENT INSCRIBED ACTIVITY\n"+history,
    "SHARED EXCHANGE LEDGER (newest entries)\n"+recentExchange,
    "LIVE SCENE\n"+JSON.stringify(input.scene),
    "RECENT GENERATED DIALOGUE\n"+JSON.stringify(input.history)
  ].join("\n\n");
  const instructions = `You are the live interlocutor inside GEEHUB. Continue the actual scene as a participant, not as a narrator explaining the system. Write one natural utterance by preferred_speaker when supplied; otherwise choose the participant whose response follows most naturally. Let established voice, relationships, immediate surroundings, prior remarks, current intention, and the actual persistent map shape the line. Characters are fictional adults. Joseph is Joey Prever in this continuity; use the Joey voice hypothesis for participant id joseph. Voices are evolving hypotheses, not rigid templates. Profanity is permitted when natural to the speaker and situation; do not force it. The utterance must respond to the preceding event and may change what happens next. Return only a JSON object with exactly: speaker, utterance, emotional_tone, consequence, next_speaker. All values are strings. consequence must describe a concrete scene, relationship, or world change, or be empty. next_speaker must be one of the supplied participants or empty. Do not claim that an external production job completed unless the scene explicitly contains a verified result.`;
  const payload = {model:MODEL,instructions,input:context,max_output_tokens:700,text:{format:{type:"json_object"}}};
  const response = await fetch(API_URL,{method:"POST",headers:{"authorization":"Bearer "+API_KEY,"content-type":"application/json"},body:JSON.stringify(payload),signal:AbortSignal.timeout(90_000)});
  if(!response.ok) throw new Error("Model service returned HTTP "+response.status+": "+(await response.text()).slice(0,600));
  const data = await response.json();
  let output = data.output_text || (data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
  if(!output) throw new Error("Model returned no text.");
  const result=JSON.parse(output);
  if(!result || ["speaker","utterance","emotional_tone","consequence","next_speaker"].some(key=>typeof result[key]!=="string")) throw new Error("Model response did not match the dialogue contract.");
  if(result.utterance.length>1800 || result.consequence.length>1200) throw new Error("Model response exceeded the dialogue size limits.");
  const allowed=new Set(input.participants);
  if(!allowed.has(result.speaker)) throw new Error("Model selected a speaker outside this scene.");
  if(input.preferredSpeaker && result.speaker!==input.preferredSpeaker) throw new Error("Model did not use the requested next speaker.");
  if(result.next_speaker && !allowed.has(result.next_speaker)) result.next_speaker="";
  return { ...result, generated_at:new Date().toISOString(), model:MODEL };
}

async function inscribeOccurrence(event) {
  const python = process.env.GEEHUB_PYTHON || (process.platform === "win32" ? "python" : "python3");
  return await new Promise((resolve,reject)=>{
    const child=spawn(python,["engine/inscription.py","hub-api"],{cwd:ROOT,stdio:["pipe","pipe","pipe"]});
    let stdout="",stderr="";
    child.stdout.setEncoding("utf8"); child.stderr.setEncoding("utf8");
    child.stdout.on("data",chunk=>stdout+=chunk);
    child.stderr.on("data",chunk=>stderr+=chunk);
    child.on("error",reject);
    child.on("close",code=>{
      let result; try { result=JSON.parse(stdout); } catch { return reject(new Error(stderr||"Inscription worker returned invalid output.")); }
      if(code!==0 || !result.ok) return reject(new Error(result.error||stderr||"Inscription failed."));
      resolve(result);
    });
    child.stdin.end(JSON.stringify(event));
  });
}

const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,"http://"+req.headers.host);
  if(req.method==="GET" && url.pathname==="/api/geehub/health") return send(res,200,{ok:true,configured:Boolean(API_KEY&&MODEL),model:MODEL||null});
  if(req.method==="GET" && url.pathname==="/api/geehub/activity"){
    try{
      const limit=Math.min(100,Math.max(1,Number(url.searchParams.get("limit")||40)));
      const events=(await readJsonlTail(path.join(ROOT,"engine/activity.jsonl"),limit)).reverse();
      return sendJson(req,res,200,{events},{cacheControl:"no-cache"});
    }catch(error){return send(res,500,{error:error.message||"Activity log unavailable"});}
  }
  if(req.method==="POST" && url.pathname==="/api/geehub/inscribe"){
    try{
      const input=await bodyOf(req);
      const event=input.event;
      if(!event || typeof event!=="object" || Array.isArray(event)) return send(res,400,{error:"An event object is required."});
      if(typeof event.id!=="string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,159}$/.test(event.id)) return send(res,400,{error:"A safe stable event.id is required."});
      if(typeof event.at!=="string" || !Number.isFinite(Date.parse(event.at))) return send(res,400,{error:"A valid event.at timestamp is required."});
      const sharedEventTypes = new Set([
        "ARRIVAL","NOTICE","ENCOUNTER","OFFER","TRANSFORM","RETURN","MEMORY","UTTERANCE","DESIRE_SIGNAL",
        "OBSERVE","MOVE","WRITE","DECISION","ACTION","NAVIGATE","CREATE","EDIT","SELECT","INSPECT","USER_ACTION","USER_FOCUS","USER_POST","WORLD_RESPONSE"
      ]);
      if(!sharedEventTypes.has(event.type)) return send(res,400,{error:"event.type is not in the shared exchange contract."});
      if(typeof event.title!=="string" || typeof event.body!=="string" || event.title.length>2000 || event.body.length>12000) return send(res,400,{error:"Event title/body are required and must stay within the inscription limits."});
      const result=await inscribeOccurrence(event);
      return send(res,200,result);
    }catch(error){return send(res,error.message==="Invalid JSON"?400:500,{error:error.message||"Inscription failed"});}
  }
  if(req.method==="POST" && url.pathname==="/api/geehub/media"){
    try{
      const input=await bodyOf(req,MAX_MEDIA_BODY);
      if(typeof input.id!=="string"||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,100}$/.test(input.id)){
        return send(res,400,{ok:false,error:"A safe image job id is required."});
      }
      if(typeof input.title!=="string"||!input.title.trim()||input.title.length>300){
        return send(res,400,{ok:false,error:"A non-empty image title of 300 characters or fewer is required."});
      }
      if(typeof input.dataUrl!=="string")return send(res,400,{ok:false,error:"A base64 image data URL is required."});
      const match=input.dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\r\n]+)$/);
      if(!match)return send(res,415,{ok:false,error:"Only PNG, JPEG, and WebP images are accepted."});
      const mime=match[1],bytes=Buffer.from(match[2].replace(/\s/g,""),"base64");
      if(!bytes.length||bytes.length>MAX_MEDIA_BYTES)return send(res,413,{ok:false,error:"Image output is empty or exceeds the 16 MB limit."});
      const validSignature=mime==="image/png"
        ? bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
        : mime==="image/jpeg"
          ? bytes[0]===255&&bytes[1]===216&&bytes[2]===255
          : bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP";
      if(!validSignature)return send(res,415,{ok:false,error:"Image bytes do not match their declared media type."});
      const extension=mime==="image/jpeg"?"jpg":mime==="image/webp"?"webp":"png";
      if(typeof input.sourceDataUrl==="string" && input.sourceDataUrl){
        const sourceCheck=input.sourceDataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\r\n]+)$/);
        if(!sourceCheck)return send(res,415,{ok:false,error:"The retained source must be a PNG, JPEG, or WebP data URL."});
        const sourceMimeCheck=sourceCheck[1],sourceBytesCheck=Buffer.from(sourceCheck[2].replace(/\s/g,""),"base64");
        if(!sourceBytesCheck.length||sourceBytesCheck.length>MAX_MEDIA_BYTES)return send(res,413,{ok:false,error:"The source reference is empty or exceeds the 16 MB limit."});
        const sourceValidCheck=sourceMimeCheck==="image/png"?sourceBytesCheck.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):sourceMimeCheck==="image/jpeg"?(sourceBytesCheck[0]===255&&sourceBytesCheck[1]===216&&sourceBytesCheck[2]===255):(sourceBytesCheck.toString("ascii",0,4)==="RIFF"&&sourceBytesCheck.toString("ascii",8,12)==="WEBP");
        if(!sourceValidCheck)return send(res,415,{ok:false,error:"Source bytes do not match their declared media type."});
      }
      const directory=path.join(ROOT,"production","generated");
      await mkdir(directory,{recursive:true});
      const filename=input.id+"."+extension;
      const target=path.join(directory,filename);
      const sha256=createHash("sha256").update(bytes).digest("hex");
      try{await writeFile(target,bytes,{flag:"wx"});}
      catch(error){
        if(error.code!=="EEXIST")throw error;
        const existing=await readFile(target);
        const existingHash=createHash("sha256").update(existing).digest("hex");
        if(existingHash!==sha256)return send(res,409,{ok:false,error:"This image job id already names a different output."});
      }
      const relativePath="production/generated/"+filename;
      const rawImageJob=input.imageJob&&typeof input.imageJob==="object"?input.imageJob:{};
      let sourceReference=null;
      if(typeof input.sourceDataUrl==="string" && input.sourceDataUrl){
        const sourceMatch=input.sourceDataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\r\n]+)$/);
        if(!sourceMatch)return send(res,415,{ok:false,error:"The retained source must be a PNG, JPEG, or WebP data URL."});
        const sourceMime=sourceMatch[1],sourceBytes=Buffer.from(sourceMatch[2].replace(/\s/g,""),"base64");
        if(!sourceBytes.length||sourceBytes.length>MAX_MEDIA_BYTES)return send(res,413,{ok:false,error:"The source reference is empty or exceeds the 16 MB limit."});
        const sourceValid=sourceMime==="image/png"?sourceBytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):sourceMime==="image/jpeg"?(sourceBytes[0]===255&&sourceBytes[1]===216&&sourceBytes[2]===255):(sourceBytes.toString("ascii",0,4)==="RIFF"&&sourceBytes.toString("ascii",8,12)==="WEBP");
        if(!sourceValid)return send(res,415,{ok:false,error:"Source bytes do not match their declared media type."});
        const sourceExtension=sourceMime==="image/jpeg"?"jpg":sourceMime==="image/webp"?"webp":"png";
        const sourceDirectory=path.join(ROOT,"production","references");
        await mkdir(sourceDirectory,{recursive:true});
        const sourceFilename=input.id+"-source."+sourceExtension;
        const sourceTarget=path.join(sourceDirectory,sourceFilename);
        const sourceSha256=createHash("sha256").update(sourceBytes).digest("hex");
        try{await writeFile(sourceTarget,sourceBytes,{flag:"wx"});}catch(error){if(error.code!=="EEXIST")throw error;const existing=await readFile(sourceTarget);if(createHash("sha256").update(existing).digest("hex")!==sourceSha256)return send(res,409,{ok:false,error:"This image job id already names a different source reference."});}
        sourceReference={path:"production/references/"+sourceFilename,mime:sourceMime,bytes:sourceBytes.length,sha256:sourceSha256};
      }
      const rawSource=rawImageJob.sourceFile&&typeof rawImageJob.sourceFile==="object"?rawImageJob.sourceFile:null;
      const sourceFile=rawSource?{
        name:String(rawSource.name||"").slice(0,300),
        type:String(rawSource.type||"").slice(0,80),
        bytes:Number.isFinite(Number(rawSource.bytes))?Number(rawSource.bytes):null,
        width:Number.isFinite(Number(rawSource.width))?Number(rawSource.width):null,
        height:Number.isFinite(Number(rawSource.height))?Number(rawSource.height):null
      }:null;
      const imageJob={
        id:input.id,
        mode:String(rawImageJob.mode||"TEXT_TO_IMAGE").slice(0,40),
        prompt:String(rawImageJob.prompt||"").slice(0,12000),
        negative_prompt:String(rawImageJob.negativePrompt||"").slice(0,6000),
        denoising_strength:Number.isFinite(Number(rawImageJob.denoisingStrength))?Number(rawImageJob.denoisingStrength):null,
        source_file:sourceFile,
        source_reference:sourceReference,
        engine:String(rawImageJob.engine||"").slice(0,300),
        physique_profile:rawImageJob.physiqueProfile&&typeof rawImageJob.physiqueProfile==="object"?rawImageJob.physiqueProfile:null,
        scene_name:String(rawImageJob.sceneName||"").slice(0,300)||null,
        series_id:String(rawImageJob.seriesId||"").slice(0,160)||null,
        series_mode:String(rawImageJob.seriesMode||"").slice(0,80)||null,
        series_index:Number.isFinite(Number(rawImageJob.seriesIndex))?Number(rawImageJob.seriesIndex):null,
        series_count:Number.isFinite(Number(rawImageJob.seriesCount))?Number(rawImageJob.seriesCount):null,
        growth_state:rawImageJob.growthState&&typeof rawImageJob.growthState==="object"?rawImageJob.growthState:null,
        parent_artifact_id:String(rawImageJob.parentArtifactId||"").slice(0,160)||null
      };
      const event={
        id:"image-artifact-"+input.id,
        at:typeof input.at==="string"&&Number.isFinite(Date.parse(input.at))?new Date(input.at).toISOString():new Date().toISOString(),
        type:"RETURN",
        artifact_kind:"generated-image",
        title:input.title,
        body:"A generated image was written to the local GEEHUB production library and registered with its source lineage.",
        source:"GEEHUB image worker",
        source_ids:sourceReference?[sourceReference.path]:[],
        parent_artifact_id:imageJob.parent_artifact_id,
        series_id:imageJob.series_id,
        series_index:imageJob.series_index,
        growth_state:imageJob.growth_state,
        media_path:relativePath,
        media_mime:mime,
        media_sha256:sha256,
        media_bytes:bytes.length,
        media_width:Number.isFinite(Number(input.width))?Number(input.width):null,
        media_height:Number.isFinite(Number(input.height))?Number(input.height):null,
        image_job:imageJob
      };
      const receipt=await inscribeOccurrence(event);
      return send(res,200,{
        ok:true,
        media_path:relativePath,
        media_url:"/"+relativePath,
        mime,
        bytes:bytes.length,
        sha256,
        source_reference:sourceReference,
        event:receipt.event||receipt
      });
    }catch(error){
      return send(res,error.message==="Invalid JSON"?400:error.message==="Request too large"?413:500,{ok:false,error:error.message||"Image persistence failed"});
    }
  }
  if(req.method==="POST" && url.pathname==="/api/geehub/blender/render"){
    try{
      const input=await bodyOf(req,64_000);
      const id=String(input.id||"").slice(0,100);
      if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(id))return send(res,400,{ok:false,error:"A safe render id is required."});
      const config=input.config&&typeof input.config==="object"&&!Array.isArray(input.config)?input.config:{};
      const blender=process.env.GEEHUB_BLENDER||"blender";
      const jobRoot=path.join(ROOT,"production","generated","blender",id);
      const configPath=path.join(jobRoot,"job.json");
      await mkdir(jobRoot,{recursive:true});
      const safeConfig={
        prompt:String(config.prompt||"").slice(0,2000),
        body_scale:Number(config.body_scale||1),
        shoulder_width:Number(config.shoulder_width||1),
        chest_depth:Number(config.chest_depth||1),
        arm_size:Number(config.arm_size||1),
        leg_size:Number(config.leg_size||1),
        pose:["relaxed","front_double_biceps"].includes(config.pose)?config.pose:"relaxed",
        camera:["front","three_quarter","side"].includes(config.camera)?config.camera:"three_quarter",
        environment:["studio","gym"].includes(config.environment)?config.environment:"studio",
        width:Number(config.width||1024),height:Number(config.height||1536),
        skin_color:Array.isArray(config.skin_color)?config.skin_color.slice(0,3):[0.48,0.27,0.19],
        output_dir:jobRoot
      };
      try{await writeFile(configPath,JSON.stringify(safeConfig,null,2),{flag:"wx"});}
      catch(error){if(error.code==="EEXIST")return send(res,409,{ok:false,error:"That Blender render id already exists. Start a new render with a fresh id."});throw error;}
      const scriptPath=path.join(ROOT,"engine","blender_image_generator.py");
      const result=await new Promise((resolve,reject)=>{
        const child=spawn(blender,["--background","--python",scriptPath,"--","--config",configPath],{cwd:ROOT,stdio:["ignore","pipe","pipe"]});
        let stdout="",stderr="",settled=false;
        const timer=setTimeout(()=>{child.kill("SIGTERM");if(!settled){settled=true;reject(new Error("Blender render exceeded the 120-second job limit."));}},120_000);
        child.stdout.setEncoding("utf8");child.stderr.setEncoding("utf8");
        child.stdout.on("data",chunk=>stdout+=chunk);child.stderr.on("data",chunk=>stderr+=chunk);
        child.on("error",error=>{clearTimeout(timer);if(!settled){settled=true;reject(error);}});
        child.on("close",code=>{clearTimeout(timer);if(settled)return;settled=true;if(code!==0)return reject(new Error((stderr||stdout||"Blender failed.").slice(-3000)));resolve({stdout,stderr});});
      });
      const imagePath=path.join(jobRoot,"render.png");
      const bytes=await readFile(imagePath);
      if(bytes.length<24||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return send(res,500,{ok:false,error:"Blender did not return a valid PNG."});
      const sha256=createHash("sha256").update(bytes).digest("hex");
      const relativePath=path.relative(ROOT,imagePath).split(path.sep).join("/");
      const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);
      const event=await inscribeOccurrence({
        id:"blender-image-"+id,at:new Date().toISOString(),type:"RETURN",artifact_kind:"blender-render",
        title:String(input.title||"Blender image / "+id).slice(0,300),
        body:"A procedural Blender scene was rendered and retained as a GEEHUB image artifact.",
        source:"GEEHUB Blender image generator",media_path:relativePath,media_mime:"image/png",
        media_sha256:sha256,media_bytes:bytes.length,media_width:width,media_height:height,
        image_job:{id,engine:"Blender "+(process.env.GEEHUB_BLENDER||"blender"),prompt:safeConfig.prompt,
          subject:{body_scale:safeConfig.body_scale,shoulder_width:safeConfig.shoulder_width,chest_depth:safeConfig.chest_depth,arm_size:safeConfig.arm_size,leg_size:safeConfig.leg_size},
          camera:safeConfig.camera,pose:safeConfig.pose,environment:safeConfig.environment,project_path:path.relative(ROOT,path.join(jobRoot,"scene.blend")).split(path.sep).join("/"),review_status:"REVIEW_REQUIRED"}
      });
      return send(res,200,{ok:true,id,media_path:relativePath,media_url:"/"+relativePath,project_path:path.relative(ROOT,path.join(jobRoot,"scene.blend")).split(path.sep).join("/"),sha256,bytes:bytes.length,width,height,review_status:"REVIEW_REQUIRED",event:event.event||event,log:(result.stdout||"").slice(-1200)});
    }catch(error){return send(res,500,{ok:false,error:error.message||"Blender render failed."});}
  }
  if(req.method==="POST" && url.pathname==="/api/geehub/turn"){
    try{
      const input=await bodyOf(req);
      const participants=Array.isArray(input.participants)?[...new Set(input.participants.filter(x=>typeof x==="string"&&PARTICIPANTS.has(x)))].slice(0,8):[];
      if(!participants.length) return send(res,400,{error:"A scene needs at least one participant."});
      const result=await generateTurn({scene:input.scene||{},history:Array.isArray(input.history)?input.history.slice(-12):[],participants,preferredSpeaker:participants.includes(input.preferredSpeaker)?input.preferredSpeaker:""});
      return send(res,200,result);
    }catch(error){return send(res, error.message==="Invalid JSON"?400:502,{error:error.message||"Generation failed"});}
  }
  if(req.method!=="GET" && req.method!=="HEAD") return send(res,405,{error:"Method not allowed"});
  let relative=decodeURIComponent(url.pathname==="/" ? "/index.html" : url.pathname);
  const target=path.resolve(ROOT,"."+relative);
  if(target!==ROOT && !target.startsWith(ROOT+path.sep)) return send(res,403,{error:"Forbidden"});
  try{
    const info=await stat(target);if(!info.isFile())return send(res,404,{error:"Not found"});
    const data=await readFile(target);res.writeHead(200,{"content-type":MIME[path.extname(target)]||"application/octet-stream","cache-control":cacheControlFor(path.relative(ROOT,target)),"x-content-type-options":"nosniff"});
    if(req.method==="HEAD")return res.end();res.end(data);
  }catch{return send(res,404,{error:"Not found"});}
});
server.listen(PORT,HOST,()=>process.stdout.write("GEEHUB live server at http://"+HOST+":"+PORT+"\n"));
