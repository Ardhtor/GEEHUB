import { hexToWorld } from '../geo-cyberspace/hex-grid.js';
const $=id=>document.getElementById(id);
const NS='http://www.w3.org/2000/svg', W=1000,H=700;
const svg=$('mapSvg');
const state={scale:'WORLD',layers:new Set(['ROUTES','PLACES','MEMORY']),selected:null,projectTerritory:'all',projectQuery:''};
let data={world:null,spatial:null,detailed:null,current:null,worldState:null,currentWorld:null,placeActivity:null,projects:[],territories:[],unmappedTerritories:[],actors:[],sources:{}};
function initTheme(){
 const body=document.body,button=$('themeToggle');
 let saved='dark';try{saved=localStorage.getItem('geehub-theme')||'dark';}catch{}
 body.dataset.theme=saved==='light'?'light':'dark';
 const sync=()=>{const light=body.dataset.theme==='light';button.textContent=light?'DARK THEME':'LIGHT THEME';button.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');};
 sync();
 button.addEventListener('click',()=>{
  body.dataset.theme=body.dataset.theme==='light'?'dark':'light';
  try{localStorage.setItem('geehub-theme',body.dataset.theme);}catch{}
  sync();window.GEEHUB_CORE?.publish('theme:changed',{theme:body.dataset.theme});
 });
 return sync;
}
function recordMapAction(type,details){
 try{window.GEEHUB_INTERACTION?.record(type,{source:'TRACTUS ATLAS',section:'atlas',...details});}catch(error){console.warn('Atlas event was not queued',error);}
}
function node(tag,attrs,parent=svg){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs||{}))n.setAttribute(k,String(v));parent.appendChild(n);return n}
function htmlNode(tag,attrs,parent){const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs||{}))if(k==='text')n.textContent=v;else n.setAttribute(k,String(v));parent.appendChild(n);return n}
function text(x,y,value,attrs={},parent=svg){const n=node('text',{x,y,...attrs},parent);n.textContent=value;return n}
function clear(){while(svg.firstChild)svg.removeChild(svg.firstChild)}
function macroPoint(r){if(r.hex&&data.spatial?.hexGrid){const grid=data.spatial.hexGrid,unit=Number(grid.cellSize||6)*Number(grid.renderUnitScale||6.3333333333);return hexToWorld(Number(r.hex.q),Number(r.hex.r),unit,grid.renderOrigin||{x:260,y:65});}return{x:100+r.x*8,y:70+r.y*5.6}}
function placePulse(id){const place=data.placeActivity?.places?.[id];return place&&Number.isFinite(Number(place.event_count))?place:null}
function localPoint(r,extent){const pad=92;return{x:pad+((r.x+extent/2)/extent)*(W-pad*2),y:pad+((r.z+extent/2)/extent)*(H-pad*2)}}
function baseMap(title){clear();node('rect',{x:0,y:0,width:W,height:H,fill:'var(--gh-map-canvas)'});const defs=node('defs',{});const pattern=node('pattern',{id:'atlasGrid',width:40,height:40,patternUnits:'userSpaceOnUse'},defs);node('path',{d:'M40 0H0V40',fill:'none',stroke:'var(--gh-map-grid)','stroke-opacity':'.09','stroke-width':'.8'},pattern);const noise=node('filter',{id:'atlasTexture'},defs);node('feTurbulence',{type:'fractalNoise',baseFrequency:'.72',numOctaves:3,seed:17},noise);node('feColorMatrix',{type:'saturate',values:'0'},noise);const glow=node('radialGradient',{id:'landGlow',cx:'48%',cy:'44%',r:'76%'},defs);node('stop',{offset:'0%','stop-color':'var(--gh-map-glow)','stop-opacity':'.48'},glow);node('stop',{offset:'100%','stop-color':'var(--gh-map-canvas)','stop-opacity':'0'},glow);node('rect',{x:0,y:0,width:W,height:H,fill:'url(#landGlow)'});node('rect',{x:0,y:0,width:W,height:H,fill:'url(#atlasGrid)'});node('rect',{x:0,y:0,width:W,height:H,filter:'url(#atlasTexture)',opacity:'.10'});for(let i=0;i<6;i++){const x=170+i*126,y=260+Math.sin(i*.8)*54;node('path',{d:'M '+(x-90)+' '+y+' C '+(x-70)+' '+(y-75)+' '+(x+65)+' '+(y-92)+' '+(x+102)+' '+(y-18)+' S '+(x+48)+' '+(y+92)+' '+(x-42)+' '+(y+76),fill:'none',stroke:'#b3c1a7','stroke-opacity':'.10','stroke-width':'1.2'});}text(34,665,title.toUpperCase(),{'font-size':11,fill:'#80938a','letter-spacing':2});}
function detail(item,kind,scale,coords,path){$('detailName').textContent=item.name||item.id;$('detailText').textContent=item.description||item.lore||'No descriptive passage has been attached to this record yet.';$('detailId').textContent=item.id||'—';$('detailType').textContent=kind||item.kind||item.type||'PLACE';$('detailCoords').textContent=coords||'—';$('detailScale').textContent=scale||state.scale;$('detailState').textContent=item.id===data.current?.regionId?'CURRENT WORLD LOCATION':'Repository record';$('detailLink').replaceChildren();if(path&&path!=='#'){const a=document.createElement('a');a.href=path.startsWith('./')?'../'+path.slice(2):path.startsWith('../')?path:path.startsWith('/')?'..'+path:'../'+path;a.textContent='OPEN SOURCE RECORD ↗';$('detailLink').appendChild(a)}}
function selectNode(item,kind,scale,coords,path){
 state.selected=item.id;detail(item,kind,scale,coords,path);renderSelection();
 if((data.world.regions||[]).some(region=>region.id===item.id)){state.projectTerritory=item.id;const filter=$('projectTerritory');if(filter)filter.value=item.id;renderProjectList();}
 renderPlaceActivity();
 window.GEEHUB_CORE?.publish('atlas:selection',{id:item.id,name:item.name||item.id,scale});
 recordMapAction('OBSERVE',{title:'Observed '+(item.name||item.id),body:'Inspected '+kind+' '+(item.name||item.id)+' at '+(coords||'unrecorded coordinates')+' on the '+scale+' map.',to:item.id,region_id:item.id,map_kind:kind,map_scale:scale,coordinates:coords});
 window.GEEHUB_ENVIRONMENT?.transition('NOTICE','The Atlas settles around '+(item.name||item.id)+'. Its map record remains intact while the selected place enters view.');
}
function renderSelection(){svg.querySelectorAll('[data-id]').forEach(g=>g.classList.toggle('selected',g.getAttribute('data-id')===state.selected))}
function buttonSet(host,items,active,handler){host.replaceChildren();for(const item of items){const b=htmlNode('button',{type:'button',text:item.label},host);b.classList.toggle('active',active.has?active.has(item.id):active===item.id);b.onclick=()=>handler(item.id)}}
function drawMacro(){
 const spatialById=new Map((data.spatial.regions||[]).map(r=>[r.id,r]));
 const regions=(data.world.regions||[]).map(r=>({...r,...(spatialById.get(r.id)||{})})),byId=new Map(regions.map(r=>[r.id,r]));
 baseMap('World graph / axial hex coordinates');
 if(state.layers.has('HEXES')){const radius=Number(data.spatial.hexGrid?.cellSize||6)*6.3333333333;for(const r of regions){const p=macroPoint(r),points=Array.from({length:6},(_,i)=>{const angle=(-90+i*60)*Math.PI/180;return (p.x+radius*Math.cos(angle))+','+(p.y+radius*Math.sin(angle));}).join(' ');const cell=node('polygon',{points,fill:'#7caa98','fill-opacity':'.055',stroke:'#91b9a8','stroke-opacity':'.24','stroke-width':1,'stroke-dasharray':'3 5'});const tip=node('title',{},cell);tip.textContent=(r.name||r.id)+' · axial '+r.hex.q+', '+r.hex.r;}}
 if(state.layers.has('ROUTES'))for(const [a,b] of data.spatial.routes||[]){const A=byId.get(a),B=byId.get(b);if(!A||!B)continue;const p=macroPoint(A),q=macroPoint(B),cx=(p.x+q.x)/2,cy=(p.y+q.y)/2-24,route=node('path',{d:'M '+p.x+' '+p.y+' Q '+cx+' '+cy+' '+q.x+' '+q.y,fill:'none',stroke:'#8bb9a9','stroke-opacity':'.27','stroke-width':2,'stroke-dasharray':'5 8'});const notes=(data.spatial.routeNotes||[]).filter(n=>(n.from===a&&n.to===b)||(n.from===b&&n.to===a));if(notes.length){const tip=node('title',{},route);tip.textContent=notes.map(n=>n.title).join(' / ');}}
 if(state.layers.has('PLACES'))for(const r of regions){const p=macroPoint(r),radius=10+Number(r.radius||4)*2.5,g=node('g',{'data-id':r.id,tabindex:0,role:'button','aria-label':r.name||r.id,class:'map-node'});node('circle',{cx:p.x,cy:p.y,r:radius+10,fill:'#9bc6b0','fill-opacity':'.045'},g);node('circle',{cx:p.x,cy:p.y,r:radius,fill:r.kind==='WORLD'?'#c6b88f':'#19352b',stroke:'#9db9a7','stroke-width':1.3},g);node('circle',{cx:p.x,cy:p.y,r:3,fill:'#d9c99e'},g);const pulse=placePulse(r.id);if(pulse){const count=Number(pulse.event_count);const intensity=Math.min(1,Math.log1p(count)/Math.log(101));const pulseRadius=radius+13+intensity*19;node('circle',{cx:p.x,cy:p.y,r:pulseRadius,fill:'none',stroke:'#d8bd82','stroke-opacity':String(.18+intensity*.48),'stroke-width':String(1+intensity*2),'stroke-dasharray':count>20?'2 4':'3 7'},g);const tip=node('title',{},g);tip.textContent=count+' inscribed events · latest: '+(pulse.latest_title||'untitled');text(p.x+radius+8,p.y+4,(r.name||r.id)+' · '+count,{'font-size':12,fill:'#d7e0d9'},g);}else{text(p.x+radius+8,p.y+4,r.name||r.id,{'font-size':12,fill:'#d7e0d9'},g);}const coordinates=r.hex?'HEX '+r.hex.q+', '+r.hex.r+' / XY '+r.x+', '+r.y:r.x+', '+r.y;g.addEventListener('click',()=>selectNode(r,r.kind,'WORLD',coordinates,r.path));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectNode(r,r.kind,'WORLD',coordinates,r.path)}});if(data.current?.regionId===r.id&&state.layers.has('MEMORY'))node('circle',{cx:p.x,cy:p.y,r:radius+16,fill:'none',stroke:'#e4ca8d','stroke-width':3,'stroke-dasharray':'3 5'},g);}
 if(state.layers.has('MEMORY')&&data.current){const r=byId.get(data.current.regionId);if(r){const p=macroPoint(r);node('circle',{cx:p.x,cy:p.y,r:34,fill:'none',stroke:'#e4ca8d','stroke-width':2,'stroke-opacity':'.8'});text(p.x+28,p.y-29,'CURRENT',{'font-size':10,fill:'#e4ca8d','letter-spacing':1});}}
 if(!state.layers.has('PLACES'))text(500,350,'PLACES LAYER OFF',{'font-size':16,fill:'#8ea29b','text-anchor':'middle'});
 $('mapCaption').textContent='WORLD SURVEY / '+regions.length+' TERRITORIES / '+(data.spatial.routes||[]).length+' AUTHORED CONNECTIONS';
}
function drawLocal(scale){
 const spec=data.detailed.scales.find(s=>s.id===scale),extent=spec.extent;
 baseMap(spec.name+' / local coordinates');
 const regions=(data.detailed.regions||[]).filter(r=>r.scale===scale),landmarks=(data.detailed.landmarks||[]).filter(r=>r.scale===scale);
 if(state.layers.has('ELEVATION'))for(const r of regions){const p=localPoint(r,extent),h=Math.max(1,Math.abs(Number(r.height||0)));for(let i=1;i<=4;i++)node('ellipse',{cx:p.x,cy:p.y,rx:18+h*4+i*12,ry:11+h*2+i*9,fill:'none',stroke:'#c6c5a1','stroke-opacity':'.13','stroke-width':1});}
 if(state.layers.has('STONE'))for(const r of regions.filter(x=>/stone|fracture/.test(x.biome||''))){const p=localPoint(r,extent);node('path',{d:'M '+(p.x-55)+' '+(p.y+15)+' l 22 -42 49 -15 36 34 -14 42 -58 19 Z',fill:'#788078','fill-opacity':'.18',stroke:'#9aa69a','stroke-opacity':'.32'});}
 if(state.layers.has('LICHEN'))for(const r of regions.filter(x=>/lichen|forest/.test(x.biome||''))){const p=localPoint(r,extent);node('circle',{cx:p.x,cy:p.y,r:38,fill:'#78906c','fill-opacity':'.12',stroke:'#9aa77a','stroke-opacity':'.22','stroke-dasharray':'2 5'});}
 if(state.layers.has('WATER'))for(const r of regions.filter(x=>/water|wetland/.test(x.biome||''))){const p=localPoint(r,extent);node('ellipse',{cx:p.x,cy:p.y,rx:52,ry:31,fill:'#4d8d92','fill-opacity':'.25',stroke:'#83b7b4','stroke-opacity':'.55'});}
 if(state.layers.has('SETTLEMENTS'))for(const r of landmarks.filter(x=>x.type==='place')){const p=localPoint(r,extent),g=node('g',{'data-id':r.id,tabindex:0,role:'button',class:'map-node'});node('path',{d:'M '+p.x+' '+(p.y-10)+' l 10 10 -10 10 -10 -10 Z',fill:'#d4c18c',stroke:'#f0e4c4','stroke-width':1},g);text(p.x+15,p.y+4,r.name,{'font-size':12,fill:'#e1dfcf'},g);g.addEventListener('click',()=>selectNode(r,'PLACE',scale,r.x+', '+r.y+', '+r.z));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectNode(r,'PLACE',scale,r.x+', '+r.y+', '+r.z)}});}
 if(state.layers.has('PASSAGES'))for(const r of landmarks.filter(x=>x.type==='passage')){const p=localPoint(r,extent),g=node('g',{'data-id':r.id,tabindex:0,role:'button',class:'map-node'});node('circle',{cx:p.x,cy:p.y,r:8,fill:'#83c6bf',stroke:'#d3e6dc','stroke-width':1.4},g);text(p.x+14,p.y+4,r.name,{'font-size':12,fill:'#9dd5ca'},g);g.addEventListener('click',()=>selectNode(r,'PASSAGE',scale,r.x+', '+r.y+', '+r.z));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectNode(r,'PASSAGE',scale,r.x+', '+r.y+', '+r.z)}});}
 if(state.layers.has('MEMORY')&&data.current){const match=landmarks.find(x=>x.id===data.current.regionId)||regions.find(x=>x.id===data.current.regionId);if(match){const p=localPoint(match,extent);node('circle',{cx:p.x,cy:p.y,r:28,fill:'none',stroke:'#e4ca8d','stroke-width':2,'stroke-dasharray':'3 4'});}}
 if(state.layers.has('CHARACTERS'))text(500,350,'NO CHARACTER LOCATIONS AUTHORED AT THIS SCALE',{'font-size':13,fill:'#8ea29b','text-anchor':'middle'});
 const shown=regions.length+landmarks.length;$('mapCaption').textContent=spec.name.toUpperCase()+' / '+shown+' AUTHORED SPATIAL RECORDS / '+extent+' WORLD-RELATIVE UNITS';
 if(state.layers.has('WATER')&&!regions.some(x=>/water|wetland/.test(x.biome||'')))$('status').textContent='WATER LAYER: NO WATER FEATURES ARE AUTHORED AT THIS SCALE.';
}
function renderLayers(){
 const host=$('layerControls');host.replaceChildren();
 const items=state.scale==='WORLD'?[{id:'HEXES',label:'Hex cells'},{id:'ROUTES',label:'Routes'},{id:'PLACES',label:'Territories'},{id:'MEMORY',label:'Current memory'}]:data.detailed.layers;
 for(const item of items){const b=htmlNode('button',{type:'button',text:item.label},host);b.classList.toggle('active',state.layers.has(item.id));b.setAttribute('aria-pressed',String(state.layers.has(item.id)));b.onclick=()=>{const enabled=!state.layers.has(item.id);state.layers.has(item.id)?state.layers.delete(item.id):state.layers.add(item.id);recordMapAction('ACTION',{title:(enabled?'Enabled ':'Disabled ')+item.label+' layer',body:'Changed the Atlas layer '+item.id+' at scale '+state.scale+'.',map_scale:state.scale,layer:item.id,enabled});render()};}
}
function renderScales(){
 const host=$('scaleControls');host.replaceChildren();
 const items=[{id:'WORLD',label:'World'}].concat(data.detailed.scales.filter(s=>s.id!=='WORLD').map(s=>({id:s.id,label:s.id==='VEYRT'?'Veyrthalis':s.name})));
 for(const item of items){const b=htmlNode('button',{type:'button',text:item.label},host);b.classList.toggle('active',state.scale===item.id);b.setAttribute('aria-pressed',String(state.scale===item.id));b.onclick=()=>{const previous=state.scale;state.scale=item.id;state.layers=new Set(item.id==='WORLD'?['HEXES','ROUTES','PLACES','MEMORY']:['ELEVATION','STONE','LICHEN','WATER','PASSAGES','SETTLEMENTS','MEMORY']);recordMapAction('NAVIGATE',{title:'Entered '+item.label,body:'Changed Atlas scale from '+previous+' to '+item.id+'.',from:previous,to:item.id,map_scale:item.id});window.GEEHUB_ENVIRONMENT?.transition('NOTICE','The Atlas enters '+item.label+'. The new scale inherits only authored coordinates and relationships.');render()};}
}
function renderStoryPin(){const pin=data.current;if(!pin){$('storyPinName').textContent='NO ACTIVE ENCOUNTER';$('storyPinStatus').textContent='The shared world-state has no active encounter.';$('storyPinText').textContent='';$('storyPinSource').textContent='';return}const region=(data.world.regions||[]).find(r=>r.id===pin.regionId);$('storyPinName').textContent=pin.regionName||pin.regionId;$('storyPinStatus').textContent=region?'PLACED · CANONICAL WORLD COORDINATES':'UNPLACED · A GEOGRAPHIC SURVEY IS REQUIRED';$('storyPinText').textContent=(pin.intent||'Active encounter')+' / '+(pin.subject?.agent||'unknown subject')+' / scale '+(pin.subject?.scale??'not recorded')+'. '+(pin.delta||[]).join(' · ');$('storyPinSource').textContent='RECORDING / '+(data.worldState?.activeRecording||'not specified')+' / SNAPSHOT '+(data.worldState?.snapshot||'not specified');const link=$('storyPinLink'),source=data.worldState?.activeRecording||'';if(source.startsWith('./')){link.href='../hub/'+source.slice(2);link.hidden=false}else{link.hidden=true}}
function resolveProjectPath(path){
 if(!path||path==='#')return '';
 if(path.startsWith('../'))return path;
 if(path.startsWith('./'))return '../hub/'+path.slice(2);
 return '../'+path.replace(/^\//,'');
}
function renderProjectList(){
 const host=$('projectNodes');if(!host)return;
 const q=state.projectQuery.trim().toLowerCase();
 const rows=data.projects.filter(project=>{
  const territoryMatch=state.projectTerritory==='all'||project.territoryIds.includes(state.projectTerritory);
  const textMatch=!q||[project.name,project.summary,project.description,project.id,...(project.tags||[])].filter(Boolean).join(' ').toLowerCase().includes(q);
  return territoryMatch&&textMatch;
 }).sort((a,b)=>String(a.name||a.id).localeCompare(String(b.name||b.id)));
 host.replaceChildren();
 for(const project of rows.slice(0,18)){
  const a=htmlNode('a',{class:'project-node',href:resolveProjectPath(project.path)||'#'},host);
  a.setAttribute('role','listitem');
  const title=htmlNode('strong',{text:project.name||project.id},a);
  const meta=htmlNode('small',{text:(project.status||'status unrecorded')+' · '+(project.territoryIds.length?project.territoryIds.join(', '):'no territory link')},a);
  if(!project.path||project.path==='#'){a.removeAttribute('href');a.setAttribute('aria-disabled','true');}
 }
 const linkedCount=data.projects.filter(project=>project.territoryIds.length>0).length;
 $('projectCount').textContent=rows.length+' project records'+(rows.length>18?' · showing first 18':'')+' · '+linkedCount+' territory-linked · '+data.unlinkedProjectsCount+' unlinked';
}
function renderConstellation(){
 const select=$('projectTerritory');if(!select)return;
 select.replaceChildren();
 const all=htmlNode('option',{value:'all',text:'All territories'},select);
 for(const region of data.territories){
  const option=htmlNode('option',{value:region.id,text:region.name||region.id},select);
 }
 select.value=state.projectTerritory;
 select.addEventListener('change',()=>{state.projectTerritory=select.value;renderProjectList();renderPlaceActivity();});
 $('projectSearch').addEventListener('input',event=>{state.projectQuery=event.target.value;renderProjectList();});
 const presence=$('presenceNodes');presence.replaceChildren();
 for(const actor of data.actors){
  const row=htmlNode('div',{class:'presence-node'},presence);
  htmlNode('strong',{text:actor.id},row);
  htmlNode('span',{text:(actor.locationStatus==='located'?'LOCATION RECORDED':'LOCATION UNRESOLVED')+' · '+(actor.last_event_id||'no event')},row);
 }
 $('unmappedList').textContent=data.unmappedTerritories.length
  ? data.unmappedTerritories.length+' territories need authored coordinates: '+data.unmappedTerritories.map(x=>x.name||x.id).join(', ')
  : 'All '+data.territories.length+' world territories have authored map coordinates.';
 renderProjectList();renderPlaceActivity();
}
function renderPlaceActivity(){
 const host=$('placeActivityNodes'),meta=$('placeActivityMeta');if(!host||!meta)return;
 host.replaceChildren();
 const projection=data.placeActivity;
 if(!projection){meta.textContent='The deployment has no generated activity projection. Run the Atlas projection build to expose inscribed place history.';return;}
 const placeId=state.projectTerritory!=='all'?state.projectTerritory:null;
 const place=placeId?projection.places?.[placeId]:null;
 const events=placeId?(place?.recent_events||[]):(projection.events||[]);
 const rows=events.slice(-8).reverse();
 meta.textContent=placeId
  ?(place?place.event_count+' inscribed events · '+placeId:'No place activity recorded for '+placeId)
  :(projection.processed_source_events||0)+' source events checked · '+Object.keys(projection.places||{}).length+' places · latest activity';
 if(!rows.length){const empty=htmlNode('div',{class:'constellation-meta',text:'No place-linked events in the retained activity window.'},host);return;}
 for(const event of rows){
  const card=htmlNode('article',{class:'activity-node'},host);
  htmlNode('strong',{text:event.title||event.event_id},card);
  const who=event.actor?' · '+event.actor:'';
  htmlNode('small',{text:(event.at||'time unrecorded')+who+' · '+event.kind+' · '+event.event_id},card);
  if(event.body)htmlNode('p',{text:event.body},card);
  if(event.source_line){const link=htmlNode('a',{href:'https://github.com/Ardhtor/GEEHUB/blob/main/engine/activity.jsonl#L'+event.source_line,text:'SOURCE LINE '+event.source_line},card);link.target='_blank';link.rel='noopener';}
 }
}
function render(){renderScales();renderLayers();if(state.scale==='WORLD')drawMacro();else drawLocal(state.scale);renderSelection();if(!$('status').textContent.startsWith('WATER LAYER'))$('status').textContent='DATA LOADED / '+(data.world.regions||[]).length+' WORLD TERRITORIES / '+(data.spatial.routes||[]).length+' WORLD ROUTES';}
async function load(){
 try{
  initTheme();
  await import('../engine/geehub-core.js');
  const [snapshot,detailedResponse,activityResponse]=await Promise.all([
   window.GEEHUB_CORE.loadConstellation(),
   fetch('../geo-cyberspace/detailed-maps.json',{cache:'no-store'}).then(response=>{if(!response.ok)throw new Error('Detailed maps returned '+response.status);return response.json();}),
   fetch('./place-activity.json',{cache:'no-store'}).then(response=>response.ok?response.json():null).catch(()=>null)
  ]);
  data.world=snapshot.world;data.spatial=snapshot.spatial;data.detailed=detailedResponse;
  data.worldState=snapshot.worldState;data.current=data.worldState?.activeEncounter||null;
  data.currentWorld=snapshot.currentWorld;data.placeActivity=activityResponse;data.projects=snapshot.projects;
  state.projectTerritory=data.current?.regionId||'all';
  data.territories=snapshot.territories;data.unmappedTerritories=snapshot.unmappedTerritories;data.actors=snapshot.actors;data.sources=snapshot.sources;data.unlinkedProjectsCount=snapshot.unlinkedProjects.length;
  renderStoryPin();renderConstellation();
  state.layers=new Set(['HEXES','ROUTES','PLACES','MEMORY']);
  render();
  $('detailText').textContent='The World Survey is joined to the project registry and durable actor records by explicit IDs. Select a territory to inspect its projects; unresolved character locations remain unresolved until an event records them.';
  window.GEEHUB_CORE.subscribe(message=>{
   if(message?.type==='theme:changed'&&['dark','light'].includes(message.detail?.theme)){document.body.dataset.theme=message.detail.theme;try{localStorage.setItem('geehub-theme',message.detail.theme);}catch{}const button=$('themeToggle');const light=message.detail.theme==='light';button.textContent=light?'DARK THEME':'LIGHT THEME';button.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');}
   if(message?.type==='atlas:selection'&&message.detail?.id){
    const region=data.world.regions.find(item=>item.id===message.detail.id);
    if(region&&state.selected!==region.id){
     state.selected=region.id;detail(region,region.kind,'WORLD',region.x+', '+region.y,region.path);renderSelection();
     state.projectTerritory=region.id;$('projectTerritory').value=region.id;renderProjectList();renderPlaceActivity();
    }
   }
  });
  const cached=Object.entries(data.sources).filter(([,source])=>source!=='repository').map(([key])=>key);
  $('status').textContent='DATA LOADED / '+data.territories.length+' TERRITORIES / '+data.projects.length+' PROJECTS / '+data.actors.length+' ACTOR EVENTS'+(cached.length?' / CACHED: '+cached.join(', '):' / REPOSITORY SNAPSHOT');
 }catch(error){$('status').textContent='ATLAS DATA COULD NOT LOAD';$('detailText').textContent='Run a local web server from the repository root, then open /worldspace/maps.html. '+error.message;}
}
load();
