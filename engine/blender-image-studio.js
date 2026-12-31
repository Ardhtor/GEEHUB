(() => {
  const $=id=>document.getElementById(id);
  const ranges=["body","shoulders","chest","pecProjection","arms","legs"];
  ranges.forEach(id=>$(id).addEventListener("input",()=>$(id+"V").textContent=Number($(id).value).toFixed(2)+"×"));
  $("render").addEventListener("click",async()=>{
    const button=$("render"),status=$("status"),result=$("result"),links=$("links");
    const size=Number($("resolution").value),id="blender-"+Date.now();
    const config={
      prompt:$("prompt").value,
      body_scale:Number($("body").value),
      shoulder_width:Number($("shoulders").value),
      chest_depth:Number($("chest").value),
      pectoral_projection:Number($("pecProjection").value),
      arm_size:Number($("arms").value),
      leg_size:Number($("legs").value),
      pose:$("pose").value,camera:$("camera").value,environment:$("environment").value,
      width:size===1536?1536:1024,height:size===1536?2048:size===768?1152:1536
    };
    button.disabled=true;status.textContent="BLENDER IS BUILDING THE SCENE…";links.replaceChildren();
    try{
      const response=await fetch("/api/geehub/blender/render",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id,title:config.prompt.slice(0,120)||"Blender character study",config})});
      const data=await response.json();
      if(!response.ok||!data.ok)throw new Error(data.error||"Render failed.");
      const img=document.createElement("img");img.src=data.media_url;img.alt="Blender-rendered character study";img.loading="eager";
      result.className="";result.replaceChildren(img);
      const imageLink=document.createElement("a");imageLink.href=data.media_url;imageLink.textContent="OPEN PNG";imageLink.target="_blank";
      const sceneLink=document.createElement("a");sceneLink.href="/"+data.project_path;sceneLink.textContent="OPEN EDITABLE .BLEND";sceneLink.target="_blank";
      links.append(imageLink,sceneLink);
      status.textContent="RENDERED / "+data.width+" × "+data.height+" / SHA-256 "+data.sha256.slice(0,12)+" / REVIEW REQUIRED";
    }catch(error){status.textContent="RENDER FAILED / "+error.message;}
    finally{button.disabled=false;}
  });
})();