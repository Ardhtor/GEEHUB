(()=> {
const f=document.querySelector('#figure'),o=document.querySelector('#opponent'),bar=document.querySelector('#bar'),impact=document.querySelector('#impact'),scene=document.querySelector('.scene'),levelEl=document.querySelector('#level'),stateEl=document.querySelector('#state'),historyEl=document.querySelector('#history');
const saveKey='geehub:sensation:two-paths';
const fresh=()=>({level:1,baseline:1,pressure:0,events:0,history:[]});
let routes={stream:fresh(),clearing:fresh()},active='stream';
try{const saved=JSON.parse(localStorage.getItem(saveKey));if(saved&&saved.routes){for(const key of ['stream','clearing'])if(saved.routes[key])routes[key]={...fresh(),...saved.routes[key]};if(saved.active==='stream'||saved.active==='clearing')active=saved.active;}}catch(e){}
const routeButtons={stream:document.querySelector('#route-stream'),clearing:document.querySelector('#route-clearing')};
const routeNote=document.querySelector('#route-note');
const current=()=>routes[active];
function state(){const level=current().level;if(level<=5)return'BASELINE';if(level<=10)return'PRESSURE';if(level<=16)return'EXPANSION';if(level<=21)return'MUTATION';return'NEW BASELINE'}
function save(){try{localStorage.setItem(saveKey,JSON.stringify({active,routes}))}catch(e){}}
function draw(){
 const r=current(),s=1+r.level*.14,presence=Math.min(1,r.level/25),heat=r.pressure/9;
 f.style.setProperty('--scale',s.toFixed(2));f.style.setProperty('--presence',presence.toFixed(2));f.style.setProperty('--heat',heat.toFixed(2));
 o.style.setProperty('--scale',Math.max(.58,1-r.level*.018).toFixed(2));
 bar.style.width=Math.min(100,(r.level/25)*100)+'%';
 scene.classList.toggle('overload',r.pressure>=7||r.level>=22);scene.classList.toggle('massive',r.level>=16);scene.classList.toggle('monumental',r.level>=22);
 levelEl.textContent='SCALE '+s.toFixed(2)+'×  //  PRESSURE '+r.pressure;
 stateEl.textContent=state();historyEl.textContent=active.toUpperCase()+'  /  '+(r.history.length?r.history.slice(-3).join('  / '):'BASELINE → READY');
 for(const key of ['stream','clearing']){routeButtons[key].classList.toggle('active',key===active);routeButtons[key].setAttribute('aria-pressed',String(key===active));}
 const other=active==='stream'?'clearing':'stream',echo=routes[other];
 routeNote.textContent=active.toUpperCase()+' is active at '+r.level+'/25. '+other.toUpperCase()+' remains at '+echo.level+'/25 with its own '+echo.events+' actions. Switching never erases either run.';
 save();
}
function record(kind){const r=current();r.events++;r.history.push(kind+' '+r.level+' ['+r.pressure+']');r.history=r.history.slice(-32);draw()}
function hit(){impact.classList.remove('fire');void impact.offsetWidth;impact.classList.add('fire');f.animate([{transform:'scale(var(--scale))'},{transform:'scale(calc(var(--scale) * 1.08))'},{transform:'scale(var(--scale))'}],{duration:500,easing:'cubic-bezier(.2,.8,.2,1)'});o.animate([{transform:'scale(var(--scale))'},{transform:'scale(.88)'},{transform:'scale(var(--scale))'}],{duration:500,easing:'ease-out'})}
function grow(){const r=current(),step=active==='stream'?1:2;r.level=Math.min(25,r.level+step);r.pressure=Math.min(9,r.pressure+(active==='stream'?1:2));if(r.level>=22&&r.level>r.baseline){r.baseline=r.level;r.pressure=0;record('NEW BASELINE')}else record(active==='stream'?'GROW':'SURGE');hit()}
function run(){const r=current(),step=active==='stream'?2:3,load=active==='stream'?2:3;r.level=Math.min(25,r.level+step);r.pressure=Math.min(9,r.pressure+load);if(r.level>=22){r.baseline=r.level;r.pressure=0;record('RUN → BASELINE')}else record(active==='stream'?'RUN':'BREAKTHROUGH');hit()}
function retreat(){const r=current();if(r.level>r.baseline)r.level--;r.pressure=Math.max(0,r.pressure-1);record('RETURN')}
function switchRoute(route){if(route===active)return;active=route;draw();routeNote.textContent='You returned to the other path. Its earlier state is intact; the path you left remains playable.'}
function reset(){routes[active]=fresh();record('RESET')}
document.querySelector('#up').onclick=grow;document.querySelector('#down').onclick=retreat;document.querySelector('#run').onclick=run;
routeButtons.stream.onclick=()=>switchRoute('stream');routeButtons.clearing.onclick=()=>switchRoute('clearing');
window.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='+'||e.key===' ')run();else if(e.key==='ArrowDown'||e.key==='-')retreat();else if(e.key.toLowerCase()==='r')reset();else if(e.key==='1')switchRoute('stream');else if(e.key==='2')switchRoute('clearing')});
draw();
})();