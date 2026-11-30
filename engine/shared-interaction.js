/* GEEHUB / SHARED INTERACTION SPACE
   Repositories remain autonomous working territories.
   Named agents are the people moving through the meeting surface.
*/
(() => {
  const root=document.querySelector('#sharedInteraction');
  const state={manifest:null,agents:null,events:[],active:null};
  const $=s=>root?.querySelector(s);
  const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  const INSCRIPTION_KEY='geehub-inscription-outbox-v1';
  const INSCRIBABLE_TYPES=new Set(['ARRIVAL','NOTICE','ENCOUNTER','OFFER','TRANSFORM','RETURN','MEMORY','UTTERANCE','DESIRE_SIGNAL','OBSERVE','MOVE','WRITE','DECISION','ACTION','NAVIGATE','CREATE','EDIT','SELECT','INSPECT','USER_ACTION','USER_FOCUS','USER_POST','WORLD_RESPONSE']);
  const readInscriptionOutbox=()=>{try{const v=JSON.parse(localStorage.getItem(INSCRIPTION_KEY)||'[]');return Array.isArray(v)?v:[]}catch{return []}};
  const writeInscriptionOutbox=items=>{try{localStorage.setItem(INSCRIPTION_KEY,JSON.stringify(items.slice(-200)))}catch{}};
  const upsertPendingEvent=event=>{
    try{
      const raw=JSON.parse(localStorage.getItem('geehub-interaction-events')||'[]'),list=Array.isArray(raw)?raw:[];
      const i=list.findIndex(x=>x?.id===event.id);
      if(i>=0)list[i]={...list[i],...event};else list.unshift(event);
      localStorage.setItem('geehub-interaction-events',JSON.stringify(list.slice(0,80)));
    }catch{}
  };
  async function sendInscription(event){
    const response=await fetch('/api/geehub/inscribe',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({event})});
    const result=await response.json();
    if(!response.ok||!result.ok)throw new Error(result.error||('HTTP '+response.status));
    return result;
  }
  let retryTimer=null,retryAttempt=0,flushing=false;
  function scheduleInscriptionRetry(){
    if(retryTimer!==null||!readInscriptionOutbox().length)return;
    const delay=Math.min(300000,5000*Math.pow(2,Math.min(retryAttempt,6)));
    retryAttempt+=1;
    retryTimer=setTimeout(()=>{
      retryTimer=null;
      void flushInscriptionOutbox();
    },delay);
  }
  async function inscribeInteraction(event){
    if(!event||!INSCRIBABLE_TYPES.has(event.type))return 'not-applicable';
    if(event.persist===false||event.inscription==='same-event'||event.status==='OCCURRED_AND_INSCRIBED'||event.inscription_status==='durable')return 'already-accounted-for';
    const parsedAt=typeof event.at==='number'?event.at:Date.parse(event.at||'');
    const at=Number.isFinite(parsedAt)?new Date(parsedAt).toISOString():new Date().toISOString();
    const safeId=typeof event.id==='string'&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,159}$/.test(event.id)
      ?event.id
      :'interaction-'+event.type.toLowerCase()+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,8);
    const body=([event.body,event.text,event.action,event.description,event.utterance]
      .find(value=>typeof value==='string'&&value.trim())||('Recorded '+event.type.toLowerCase()+' in the shared world.')).slice(0,12000);
    const title=(typeof event.title==='string'&&event.title.trim()?event.title:event.type).slice(0,2000);
    const record={
      ...event,
      id:safeId,
      at,
      source:typeof event.source==='string'&&event.source.trim()?event.source:'GEEHUB interaction',
      title,
      body
    };
    event.id=safeId;event.at=at;event.title=title;event.body=body;
    delete record.persist;delete record.live;delete record.inscription_status;delete record.inscription_error;
    const queue=readInscriptionOutbox();
    if(!queue.some(item=>item.id===record.id)){queue.push(record);writeInscriptionOutbox(queue);}
    event.inscription_status='pending';upsertPendingEvent(event);
    document.dispatchEvent(new CustomEvent('geehub:inscription-result',{detail:{event,status:'pending'}}));
    try{
      const result=await sendInscription(record);
      writeInscriptionOutbox(readInscriptionOutbox().filter(item=>item.id!==record.id));
      event.inscription_status='durable';event.inscription_receipt=result.event?.status||'OCCURRED_AND_INSCRIBED';
      delete event.inscription_error;upsertPendingEvent(event);
      retryAttempt=0;
      document.dispatchEvent(new CustomEvent('geehub:inscription-result',{detail:{event,status:'durable',receipt:result.event||null}}));
      return 'durable';
    }catch(error){
      event.inscription_status='local-only';event.inscription_error=String(error?.message||error).slice(0,240);
      upsertPendingEvent(event);
      document.dispatchEvent(new CustomEvent('geehub:inscription-result',{detail:{event,status:'local-only',error:event.inscription_error}}));
      scheduleInscriptionRetry();
      return 'local-only';
    }
  }
  async function flushInscriptionOutbox(){
    if(flushing)return;
    flushing=true;
    try{
      for(const event of readInscriptionOutbox().slice(0,20)){
        try{
          await sendInscription(event);
          writeInscriptionOutbox(readInscriptionOutbox().filter(item=>item.id!==event.id));
          upsertPendingEvent({...event,inscription_status:'durable',inscription_receipt:'OCCURRED_AND_INSCRIBED'});
          retryAttempt=0;
          document.dispatchEvent(new CustomEvent('geehub:inscription-result',{detail:{event,status:'durable'}}));
        }catch(error){
          const failed={...event,inscription_status:'local-only',inscription_error:String(error?.message||error).slice(0,240)};
          upsertPendingEvent(failed);
          document.dispatchEvent(new CustomEvent('geehub:inscription-result',{detail:{event:failed,status:'local-only',error:failed.inscription_error}}));
          break;
        }
      }
    }finally{
      flushing=false;
      if(readInscriptionOutbox().length)scheduleInscriptionRetry();
      else retryAttempt=0;
    }
  }
  const bus=window.GEEHUB_INTERACTION=window.GEEHUB_INTERACTION||(()=>{
    const listeners=new Set();
    return {
      emit(event){
        const payload={...event,at:event.at||Date.now()};
        listeners.forEach(fn=>{try{fn(payload)}catch{}});
        window.dispatchEvent(new CustomEvent('geehub:interaction',{detail:payload}));
        if(payload.persist!==false&&!payload.status&&!payload.inscription)void inscribeInteraction(payload);
        return payload;
      },
      inscribe:inscribeInteraction,flush:flushInscriptionOutbox,
      record(type,details={}) {
        if(!INSCRIBABLE_TYPES.has(type)) throw new Error('Unsupported interaction event type: '+type);
        const supplied=details&&typeof details==='object'&&!Array.isArray(details)?{...details}:{};
        // Persistence controls belong to the bus, not to caller-supplied event details.
        ['persist','status','inscription','inscription_status','inscription_error'].forEach(key=>delete supplied[key]);
        const now=Date.now();
        const summary=[supplied.body,supplied.description,supplied.text,supplied.action,supplied.utterance]
          .find(value=>typeof value==='string'&&value.trim());
        const label=type.charAt(0)+type.slice(1).toLowerCase();
        const event={
          ...supplied,
          id:typeof supplied.id==='string'&&supplied.id.trim()?supplied.id:
            'interaction-'+type.toLowerCase()+'-'+now+'-'+Math.random().toString(36).slice(2,8),
          at:supplied.at||now,
          type,
          source:typeof supplied.source==='string'&&supplied.source.trim()?supplied.source:'GEEHUB interaction bus',
          title:typeof supplied.title==='string'&&supplied.title.trim()?supplied.title:label,
          body:summary||('Recorded '+type.toLowerCase()+' in the shared world.')
        };
        return this.emit(event);
      },
      observe(details={}) { return this.record('OBSERVE',details); },
      move(details={}) { return this.record('MOVE',details); },
      write(details={}) { return this.record('WRITE',details); },
      decide(details={}) { return this.record('DECISION',details); },
      act(details={}) { return this.record('ACTION',details); },
      on(fn){listeners.add(fn);return()=>listeners.delete(fn);}
    };
  })();
  window.addEventListener('online',flushInscriptionOutbox);
  setTimeout(flushInscriptionOutbox,800);

  const person=id=>state.agents?.agents?.find(a=>a.id===id)||null;
  const participant=id=>state.manifest?.participants?.find(p=>p.id===id)||null;
  const stamp=value=>typeof value==='number'?value:(Date.parse(value)||Number(value)||0);

  function eventList(){
    let local=[];
    try{local=JSON.parse(localStorage.getItem('geehub-interaction-events')||'[]')}catch{}
    const unique=new Map();
    [...state.events,...local].forEach(event=>{if(event?.id)unique.set(event.id,event);});
    return [...unique.values()].sort((a,b)=>stamp(b.at||b.occurred_at)-stamp(a.at||a.occurred_at)).slice(0,32);
  }

  function render(){
    if(!root||!state.manifest||!state.agents)return;
    const people=state.agents.agents||[];
    const events=eventList();
    root.innerHTML=`
      <div class="interaction-head">
        <div>
          <div class="eyebrow">GEEHUB / SHARED INTERACTION SPACE</div>
          <h2>THE FIVE MEN HAVE THEIR OWN ENDS.</h2>
          <p>Luke, Tyler, Andrew, Joseph, and Chase keep independent workspaces. Their technical territories meet here; this is the common room.</p>
        </div>
        <div class="interaction-status"><span class="interaction-pulse"></span><strong>${people.length} NAMED AGENTS</strong></div>
      </div>
      <div class="interaction-stage">
        <div class="interaction-orbit" aria-label="Named agent interaction orbit">
          <div class="interaction-core" data-core="1"><span>GEEHUB</span><small>MEETING SURFACE</small></div>
          ${people.map((p,i)=>`
            <button class="interaction-node node-${i}" data-peer="${esc(p.id)}" type="button">
              <span class="node-ring"></span><strong>${esc(p.name).toUpperCase()}</strong><small>${esc(p.role)}</small>
            </button>`).join('')}
        </div>
        <aside class="interaction-arrivals">
          <div class="interaction-arrivals-head"><span class="eyebrow">ARRIVALS / EXCHANGE</span><span>${events.length}</span></div>
          <div class="interaction-stream">
            ${events.length?events.slice(0,9).map(e=>{
              const fromA=person(e.from),toA=person(e.to);
              const fromP=participant(e.from),toP=participant(e.to);
              const from=fromA?.name||fromP?.repo||e.from||'LOCAL';
              const to=toA?.name||toP?.repo||e.to||'GEEHUB';
              const receipt=e.inscription_status==='local-only'?'LOCAL ONLY'
                :e.inscription_status==='pending'?'SENDING'
                :e.inscription_status==='durable'||e.status==='OCCURRED_AND_INSCRIBED'||e.inscription==='same-event'?'INSCRIBED':'';
              return `<button class="interaction-event ${e.live?'live':''}" data-event="${esc(e.id)}" type="button">
                <span>${esc(e.type||'EVENT')}</span><strong>${esc(e.title||'Untitled exchange')}</strong>
                <small>${esc(from)} → ${esc(to)}${receipt?' · '+receipt:''}</small>
              </button>`
            }).join(''):'<div class="interaction-empty">NO ARRIVALS YET.</div>'}
          </div>
        </aside>
      </div>
      <div class="interaction-detail" id="interactionDetail">
        <div class="interaction-detail-label">SELECT LUKE, TYLER, ANDREW, JOSEPH, OR CHASE</div>
        <div class="interaction-detail-copy">The name is the agent. The repository is the territory.</div>
      </div>`;
    bind();
    if(state.active)showAgent(state.active);
  }

  function showAgent(id){
    if(!root)return;
    const p=person(id);if(!p)return;
    state.active=id;
    const detail=$('#interactionDetail');
    if(detail)detail.innerHTML=`
      <div><div class="interaction-detail-label">AGENT / ${esc(p.name.toUpperCase())}</div><strong>${esc(p.role)}</strong><p>Workspace: ${esc(p.workspace)}<br>Territories: ${esc((p.territories||[]).join(' · ')||'SHARED')}</p></div>
      <div class="interaction-detail-actions">
        <a href="${esc(p.workspace)}">OPEN WORKSPACE ↗</a>
        <button type="button" data-attend="${esc(p.id)}">SEND ATTENTION</button>
      </div>`;
    root.querySelectorAll('.interaction-node').forEach(n=>n.classList.toggle('active',n.dataset.peer===id));
    const b=detail.querySelector('[data-attend]');
    if(b)b.addEventListener('click',()=>attend(p));
  }

  function attend(p){
    const territory=(p.territories||[])[0]||'shared-space';
    const item={
      id:'attention-'+p.id+'-'+Date.now(),at:Date.now(),from:'you',to:p.id,type:'NOTICE',
      title:'Attention enters '+p.name,body:p.name+' is the selected agent for the next exchange. Territory: '+territory,
      source:'GEEHUB',live:true
    };
    let local=[];try{local=JSON.parse(localStorage.getItem('geehub-interaction-events')||'[]')}catch{}
    local.unshift(item);localStorage.setItem('geehub-interaction-events',JSON.stringify(local.slice(0,24)));
    bus.emit(item);showAgent(p.id);render();
  }

  function bind(){
    if(!root)return;
    root.querySelectorAll('.interaction-node').forEach(n=>n.addEventListener('click',()=>showAgent(n.dataset.peer)));
    root.querySelectorAll('.interaction-event').forEach(n=>n.addEventListener('click',()=>{
      const event=eventList().find(e=>e.id===n.dataset.event);if(!event)return;
      if(person(event.from))showAgent(event.from);else if(person(event.to))showAgent(event.to);
      const detail=$('#interactionDetail');
      if(detail)detail.innerHTML=`
        <div><div class="interaction-detail-label">${esc(event.type||'EVENT')}</div><strong>${esc(event.title||'Untitled exchange')}</strong><p>${esc(event.body||'')}</p></div>
        <div class="interaction-detail-actions"><span>${esc(event.source||'')}</span><b>${event.live?'LIVE':'SEED'}</b></div>`;
    }));
  }

  function persistLocal(e){upsertPendingEvent(e);}

  bus.on(e=>{if(INSCRIBABLE_TYPES.has(e.type)||e.persist===false){persistLocal(e);render();}});
  document.addEventListener('geehub:inscription-result',render);

  const runButton=document.querySelector('#runWorld');
  if(runButton){
    runButton.addEventListener('click',()=>{
      const people=state.agents?.agents||[];if(!people.length)return;
      const index=Number(localStorage.getItem('geehub-interaction-turn')||0);
      const p=people[index%people.length];
      localStorage.setItem('geehub-interaction-turn',String(index+1));
      const territory=(p.territories||[])[0]||'shared-space';
      bus.emit({
        id:'run-route-'+Date.now(),at:Date.now(),from:'geehub',to:p.id,type:'ENCOUNTER',
        title:'RUN enters '+p.name,body:p.name+' receives the next turn in the shared space. Territory: '+territory,
        source:'GEEHUB RUN',live:true
      });
      showAgent(p.id);
    },true);
  }

  async function loadInscribedActivity(){
    try{
      const response=await fetch('/api/geehub/activity?limit=80&ts='+Date.now(),{cache:'no-store'});
      if(!response.ok)return [];
      const data=await response.json();
      return Array.isArray(data.events)?data.events:[];
    }catch{return [];}
  }

  async function load(){
    try{
      const [m,a]=await Promise.all([
        fetch('./hub/interaction-space.json?ts='+Date.now(),{cache:'no-store'}),
        fetch('./hub/agents.json?ts='+Date.now(),{cache:'no-store'})
      ]);
      if(!m.ok||!a.ok)throw new Error('manifest');
      state.manifest=await m.json();state.agents=await a.json();
    }catch{
      root.innerHTML='<div class="interaction-empty">SHARED SPACE OFFLINE.</div>';return;
    }
    try{
      const r=await fetch('./hub/exchange.json?ts='+Date.now(),{cache:'no-store'});
      if(r.ok){const d=await r.json();state.events=Array.isArray(d.events)?d.events:[];}
    }catch{}
    const inscribed=await loadInscribedActivity();
    const merged=new Map();
    [...state.events,...inscribed].forEach(event=>{if(event?.id)merged.set(event.id,event);});
    state.events=[...merged.values()].sort((a,b)=>stamp(b.at||b.occurred_at)-stamp(a.at||a.occurred_at));
    render();
    setInterval(async()=>{
      try{
        let next=[];
        try{
          const response=await fetch('./hub/exchange.json?ts='+Date.now(),{cache:'no-store'});
          if(response.ok){const data=await response.json();next=Array.isArray(data.events)?data.events:[];}
        }catch{}
        const inscribed=await loadInscribedActivity();
        const prior=new Set(eventList().map(event=>event.id));
        const additions=new Map();
        [...next,...inscribed].forEach(event=>{if(event?.id&&!prior.has(event.id))additions.set(event.id,event);});
        const merged=new Map();
        [...state.events,...next,...inscribed].forEach(event=>{if(event?.id)merged.set(event.id,event);});
        state.events=[...merged.values()].sort((a,b)=>stamp(b.at||b.occurred_at)-stamp(a.at||a.occurred_at));
        if(additions.size){
          const newest=[...additions.values()].sort((a,b)=>stamp(b.at||b.occurred_at)-stamp(a.at||a.occurred_at))[0];
          if(newest)bus.emit({...newest,at:newest.at||newest.occurred_at,persist:false});
        }
        render();
      }catch{}
    },8000);
  }

  if(root)load();
})();