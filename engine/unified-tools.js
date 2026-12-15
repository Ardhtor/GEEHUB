/* GEEHUB unified tool layer.
   Task-level tools compose existing executable engines; no parallel shadow systems.
   Every mutating action is user-triggered and reports its actual execution state.
*/
(() => {
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const host = $('#unifiedTools');
  if (!host || window.GEEHUB_UNIFIED_TOOLS) return;

  const tools = [
    {id:'inspect',name:'Inspect world',layer:'world + Tractus',needs:[],description:'Read world, project, actor and recent event state without changing it.'},
    {id:'research',name:'Research corpus',layer:'corpus scry',needs:['GEEHUB_CORPUS_SCRY'],description:'Run the repository corpus reader and refresh its relationship signals.'},
    {id:'visual',name:'Create visual',layer:'image worker + production',needs:['GEEHUB_IMAGE_WORKER'],description:'Turn the brief into an original image job using the established growth and continuity standards.'},
    {id:'video',name:'Preview motion',layer:'procedural video + sound',needs:['GEEHUB_VIDEO_FORGE'],description:'Open the existing procedural video preview and its original sound layer.'},
    {id:'conversation',name:'Continue scene',layer:'live interlocutor + inscription',needs:['GEEHUB_LIVE_INTERLOCUTOR'],description:'Continue the current in-world exchange and preserve the resulting turn.'},
    {id:'advance',name:'Advance world',layer:'world autonomy + sensation',needs:['GEEHUB_WORLD_AUTONOMY'],description:'Advance one rule-governed world step and let the sensory layer respond.'},
    {id:'selfbuild',name:'Build strongest lack',layer:'self-builder + interaction bus',needs:['GEEHUB_SELF'],description:'Select the strongest open system need and send it through the existing build path.'},
    {id:'record',name:'Inscribe observation',layer:'shared interaction + Tractus',needs:['GEEHUB_INTERACTION'],description:'Record the supplied observation through the shared event bus and durable inscription path.'}
  ];

  const available = tool => tool.needs.every(name => Boolean(window[name]));
  const snapshot = async () => {
    const paths = {
      world:'./world.json',
      projects:'./hub/projects.json',
      spatial:'./hub/spatial-world.json',
      currentWorld:'./engine/current-world.json',
      state:'./hub/world-state.json'
    };
    const entries = await Promise.all(Object.entries(paths).map(async ([key,path]) => {
      try { const response=await fetch(path+'?unified='+Date.now(),{cache:'no-store'}); if(!response.ok)throw new Error(String(response.status)); return [key,await response.json(), 'repository']; }
      catch(error) { return [key,null,'unavailable: '+error.message]; }
    }));
    let events=[];
    try { const response=await fetch('/api/geehub/activity?limit=20',{cache:'no-store'}); if(response.ok)events=(await response.json()).events||[]; }
    catch {}
    const data=Object.fromEntries(entries.map(([key,value])=>[key,value]));
    return {
      ...data,
      sources:Object.fromEntries(entries.map(([key,,source])=>[key,source])),
      events,
      counts:{
        regions:data.world?.regions?.length||0,
        projects:Array.isArray(data.projects)?data.projects.length:0,
        actors:Object.keys(data.currentWorld?.actors||{}).length,
        recentEvents:events.length
      }
    };
  };

  async function run(id, input={}) {
    const tool=tools.find(item=>item.id===id);
    if(!tool) throw new Error('Unknown tool: '+id);
    const missing=tool.needs.filter(name=>!window[name]);
    if(missing.length) throw new Error('Required executable layer is not loaded: '+missing.join(', '));
    const brief=String(input.brief||'').trim();
    switch(id) {
      case 'inspect': return {status:'read',data:await snapshot()};
      case 'research': return {status:'started',data:await window.GEEHUB_CORPUS_SCRY.process()};
      case 'visual': {
        if(!brief) throw new Error('Enter a visual brief before creating an image.');
        const title=String(input.title||brief.slice(0,72));
        const prompt=[
          'Create an original GEEHUB adult male model or scene.',
          'Use the Hulum’s Cave benchmark as a quality bar, never as a template to copy.',
          'Preserve one recognisable identity, dimensional anatomy, coherent muscle attachments, distinct silhouette and environmental scale.',
          'Use level human eye-height framing by default; show full body and feet when the brief concerns physique or growth.',
          'Do not default to a top-down view or a low-angle hero shot.',
          brief
        ].join('\n');
        void window.GEEHUB_IMAGE_WORKER.build({title,prompt});
        return {status:'submitted',data:{worker:'GEEHUB_IMAGE_WORKER',title,prompt,note:'The worker creates the job and owns generation, media persistence and Tractus return handling.'}};
      }
      case 'video': { window.GEEHUB_VIDEO_FORGE.preview(); return {status:'preview-started',data:{engine:'GEEHUB_VIDEO_FORGE',mode:'procedural preview',note:'Preview only; no video file is claimed or exported.'}}; }
      case 'conversation': return {status:'executed',data:await window.GEEHUB_LIVE_INTERLOCUTOR.next()};
      case 'advance': {
        const before=window.GEEHUB_WORLD_AUTONOMY.state?.()||null;
        const result=await window.GEEHUB_WORLD_AUTONOMY.tick();
        const sensory=window.GEEHUB_SENSATION?.run?.()||null;
        return {status:'executed',data:{before,result,sensory,after:window.GEEHUB_WORLD_AUTONOMY.state?.()||null}};
      }
      case 'selfbuild': return {status:'executed',data:await window.GEEHUB_SELF.run()};
      case 'record': {
        if(!brief) throw new Error('Enter an observation to inscribe.');
        const event=window.GEEHUB_INTERACTION.record('OBSERVE',{
          from:'you',to:'geehub',title:String(input.title||'USER OBSERVATION'),
          body:brief,source:'GEEHUB unified tool layer',tool:'unified-tools'
        });
        return {status:'inscribed-or-queued',data:event};
      }
      default: throw new Error('No executor is registered for '+id);
    }
  }

  window.GEEHUB_UNIFIED_TOOLS=Object.freeze({
    list:()=>tools.map(tool=>({...tool,available:available(tool)})),
    inspect:snapshot,
    run
  });

  host.innerHTML=`
    <div class="unified-tools-head">
      <div><div class="eyebrow">ONE WORK SURFACE</div><h2>TOOLS THAT WORK TOGETHER</h2><p>Each action composes existing GEEHUB executables. Sources stay distinct; outputs return to shared memory.</p></div>
      <span id="unifiedToolStatus" aria-live="polite">READY</span>
    </div>
    <div class="unified-tool-grid" id="unifiedToolGrid"></div>
    <div class="unified-tool-input"><label for="unifiedBrief">WORKING BRIEF / OBSERVATION</label><textarea id="unifiedBrief" rows="3" placeholder="Describe what should be made, noticed, continued or recorded."></textarea><div class="unified-tool-actions"><input id="unifiedTitle" aria-label="Optional title" placeholder="Optional title"><button id="unifiedRun" type="button" disabled>RUN SELECTED TOOL</button></div></div>
    <pre id="unifiedToolResult" aria-live="polite">Choose a tool. Its actual executable dependencies and result will appear here.</pre>
  `;
  const grid=$('#unifiedToolGrid',host), status=$('#unifiedToolStatus',host), result=$('#unifiedToolResult',host), brief=$('#unifiedBrief',host), title=$('#unifiedTitle',host), runButton=$('#unifiedRun',host);
  let selected='inspect',busy=false;
  function renderTools(){
    grid.innerHTML=tools.map(tool=>{
      const ready=available(tool);
      return '<button type="button" class="unified-tool'+(selected===tool.id?' selected':'')+'" data-tool="'+tool.id+'" '+(!ready?'disabled':'')+'><span>'+esc(tool.layer)+'</span><strong>'+esc(tool.name)+'</strong><small>'+esc(ready?tool.description:'Waiting for: '+tool.needs.filter(n=>!window[n]).join(', '))+'</small></button>';
    }).join('');
    grid.querySelectorAll('[data-tool]').forEach(button=>button.addEventListener('click',()=>{
      selected=button.dataset.tool;renderTools();runButton.disabled=busy;
    }));
  }
  function show(value){result.textContent=typeof value==='string'?value:JSON.stringify(value,(key,item)=>typeof item==='string'&&item.length>2400?item.slice(0,2400)+'…':item,2);}
  runButton.addEventListener('click',async()=>{
    if(busy)return;
    busy=true;runButton.disabled=true;status.textContent='RUNNING';show('Executing '+selected+'…');
    try{const output=await run(selected,{brief:brief.value,title:title.value});show(output);status.textContent=output.status.toUpperCase();}
    catch(error){show({status:'failed',error:error.message});status.textContent='FAILED';}
    finally{busy=false;runButton.disabled=!available(tools.find(x=>x.id===selected));}
  });
  renderTools();
})();
