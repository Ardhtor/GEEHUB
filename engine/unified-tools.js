/* GEEHUB unified workbench.
   A single command composes existing executables and verifies their returned state.
   No shadow production queue or parallel world state is created.
*/
(() => {
  'use strict';
  const $=(s,r=document)=>r.querySelector(s);
  const host=$('#unifiedTools');
  if(!host||window.GEEHUB_UNIFIED_TOOLS)return;

  const imageJobs=()=>{
    try{const value=JSON.parse(localStorage.getItem('geehub-image-jobs')||'[]');return Array.isArray(value)?value:[];}
    catch{return [];}
  };
  const snapshot=async()=>{
    const paths={world:'./world.json',projects:'./hub/projects.json',spatial:'./hub/spatial-world.json',currentWorld:'./engine/current-world.json',state:'./hub/world-state.json'};
    const entries=await Promise.all(Object.entries(paths).map(async([key,path])=>{
      try{const response=await fetch(path,{cache:'no-store'});if(!response.ok)throw new Error('HTTP '+response.status);return[key,await response.json(),true];}
      catch(error){return[key,{error:error.message},false];}
    }));
    let events=[];
    try{const response=await fetch('/api/geehub/activity?limit=20',{cache:'no-store'});if(response.ok)events=(await response.json()).events||[];}
    catch{}
    const data=Object.fromEntries(entries.map(([key,value])=>[key,value]));
    return {data,availability:Object.fromEntries(entries.map(([key,,ok])=>[key,ok])),events,
      counts:{regions:data.world?.regions?.length||0,projects:Array.isArray(data.projects)?data.projects.length:0,actors:Object.keys(data.currentWorld?.actors||{}).length,recentEvents:events.length}};
  };

  async function develop(brief,title){
    if(!brief)throw new Error('Describe what should be made.');
    const before=await snapshot();
    let research=null,researchError=null;
    if(window.GEEHUB_CORPUS_SCRY?.process){
      try{research=await window.GEEHUB_CORPUS_SCRY.process();}
      catch(error){researchError=String(error.message||error);}
    }else researchError='Corpus reader is not loaded.';
    const worldContext={
      regions:before.data.world?.regions||[],
      projects:before.data.projects||[],
      actors:before.data.currentWorld?.actors||{},
      recentEvents:before.events.slice(0,8)
    };
    const terms=[...new Set((brief.toLowerCase().match(/[a-z0-9]{3,}/g)||[]))];
    const rankedFiles=(Array.isArray(research?.files)?research.files:[]).map(file=>{
      const haystack=[file.path,file.title,...(file.headings||[]),...(file.top||[]),...(file.named||[])].join(' ').toLowerCase();
      const score=terms.reduce((total,term)=>total+(haystack.includes(term)?1:0),0);
      return{file,score};
    }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score).slice(0,12).map(({file,score})=>({
      path:file.path,title:file.title,headings:(file.headings||[]).slice(0,8),terms:(file.top||[]).slice(0,10),matchScore:score
    }));
    const researchContext=research?JSON.stringify({relevantFiles:rankedFiles,frequentNames:(research.names||[]).slice(0,24),kinds:research.kinds||{}}):'Corpus research unavailable; do not invent source material.';
    const researchSummary=research?{files:research.files?.length||0,namedSignals:research.names?.length||0,matchedFiles:rankedFiles.length,kinds:research.kinds||{}}:null;
    const prompt=[
      'Create an original GEEHUB visual artifact from this brief.',
      'Use Hulum’s Cave as a quality benchmark for distinct silhouette, readable stages of growth, strong spatial composition and memorable form; do not copy its models or artwork.',
      'Preserve identity and source provenance. Use dimensional anatomy, coherent muscle attachments, natural skin and believable environmental scale.',
      'Use an eye-height, level camera unless the scene itself motivates another viewpoint. Avoid repetitive low-angle hero framing.',
      'World context (repository data): '+JSON.stringify(worldContext).slice(0,3000),
      'Research context (corpus output): '+researchContext,
      'User brief: '+brief
    ].join('\n\n');
    const worker=window.GEEHUB_IMAGE_WORKER;
    if(!worker?.build)throw new Error('Image worker is not loaded.');
    const priorIds=new Set(imageJobs().map(job=>job.id));
    await worker.build({title:title||brief.slice(0,72),prompt});
    const job=imageJobs().find(item=>!priorIds.has(item.id))||imageJobs()[0]||null;
    return {
      status:job?.status||'worker-returned-no-job-record',
      job:job?{id:job.id,title:job.title,status:job.status,error:job.error||null,output:job.output||null}:null,
      research:research?{status:'completed',summary:researchSummary,matchedFiles:rankedFiles.map(file=>file.path)}:{status:'unavailable',error:researchError},
      world:before.counts
    };
  }

  async function run(command,brief,title){
    switch(command){
      case'inspect':return{status:'read-only',...(await snapshot())};
      case'develop':return develop(brief,title);
      case'continue':{
        if(!window.GEEHUB_LIVE_INTERLOCUTOR?.next)throw new Error('Conversation engine is not loaded.');
        const result=await window.GEEHUB_LIVE_INTERLOCUTOR.next();
        return{status:'executed',result};
      }
      case'advance':{
        if(!window.GEEHUB_WORLD_AUTONOMY?.tick)throw new Error('World autonomy is not loaded.');
        const before=window.GEEHUB_WORLD_AUTONOMY.state?.()||null;
        const result=await window.GEEHUB_WORLD_AUTONOMY.tick();
        const sensory=window.GEEHUB_SENSATION?.run?.()||null;
        const after=window.GEEHUB_WORLD_AUTONOMY.state?.()||null;
        return{status:'executed',before,result,sensory,after};
      }
      case'record':{
        if(!brief)throw new Error('Describe the observation to inscribe.');
        if(!window.GEEHUB_INTERACTION?.record)throw new Error('Shared interaction bus is not loaded.');
        const event=window.GEEHUB_INTERACTION.record('OBSERVE',{from:'user',to:'geehub',title:title||'Observation',body:brief,source:'GEEHUB workbench'});
        return{status:event.inscription_status||'pending',event};
      }
      default:throw new Error('Unknown workbench command.');
    }
  }

  window.GEEHUB_UNIFIED_TOOLS=Object.freeze({inspect:snapshot,run});
  host.innerHTML=`
    <div class="uw-controls">
      <select id="uwCommand" aria-label="Work to perform">
        <option value="develop">Research and make a visual</option>
        <option value="inspect">Inspect current world</option>
        <option value="continue">Continue the scene</option>
        <option value="advance">Advance the world</option>
        <option value="record">Inscribe an observation</option>
      </select>
      <input id="uwTitle" aria-label="Artifact title" placeholder="Title (optional)">
      <textarea id="uwBrief" rows="3" placeholder="What should happen?"></textarea>
      <button id="uwRun" type="button">RUN</button>
    </div>
    <div id="uwResult" aria-live="polite">No job running.</div>`;
  const command=$('#uwCommand',host),brief=$('#uwBrief',host),title=$('#uwTitle',host),button=$('#uwRun',host),result=$('#uwResult',host);
  const display=value=>{result.textContent=JSON.stringify(value,(key,item)=>typeof item==='string'&&item.length>2200?item.slice(0,2200)+'…':item,2);};
  button.addEventListener('click',async()=>{
    button.disabled=true;button.textContent='RUNNING';
    result.textContent='Working…';
    try{const output=await run(command.value,brief.value.trim(),title.value.trim());display(output);}
    catch(error){display({status:'failed',error:String(error.message||error)});}
    finally{button.disabled=false;button.textContent='RUN';}
  });
})();
