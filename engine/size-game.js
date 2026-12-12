(()=> {
const f=document.querySelector('#figure'),o=document.querySelector('#opponent'),bar=document.querySelector('#bar'),impact=document.querySelector('#impact'),scene=document.querySelector('.scene'),levelEl=document.querySelector('#level'),stateEl=document.querySelector('#state'),historyEl=document.querySelector('#history');
const saveKey='geehub:sensation:two-paths';
const fresh=()=>({level:1,baseline:1,pressure:0,events:0,history:[],unlocked:[],notice:'The first step is yours.'});
let routes={stream:fresh(),clearing:fresh()},active='stream';
try{const saved=JSON.parse(localStorage.getItem(saveKey));if(saved&&saved.routes){for(const key of ['stream','clearing'])if(saved.routes[key])routes[key]={...fresh(),...saved.routes[key]};if(saved.active==='stream'||saved.active==='clearing')active=saved.active;}}catch(e){}
const routeButtons={stream:document.querySelector('#route-stream'),clearing:document.querySelector('#route-clearing')};
const routeNote=document.querySelector('#route-note');
const stages={stream:[['BASELINE',1],['CURRENT',6],['BANK',12],['FLOODPLAIN',18],['OPEN WATER',22]],clearing:[['EDGE',1],['THICKET',6],['CANOPY',12],['CROWNLINE',18],['CROWN',22]]};
const thresholds=[6,12,18,22];
const current=()=>routes[active];
function state(){const r=current();return [...stages[active]].reverse().find(([,n])=>r.level>=n)[0]}
function save(){try{localStorage.setItem(saveKey,JSON.stringify({active,routes}))}catch(e){}}
function draw(){
 const r=current(),s=1+r.level*.14,presence=Math.min(1,r.level/25),heat=r.pressure/9;
 f.style.setProperty('--scale',s.toFixed(2));f.style.setProperty('--presence',presence.toFixed(2));f.style.setProperty('--heat',heat.toFixed(2));
 o.style.setProperty('--scale',Math.max(.58,1-r.level*.018).toFixed(2));
 bar.style.width=Math.min(100,(r.level/25)*100)+'%';
 scene.classList.toggle('overload',r.pressure>=7||r.level>=22);scene.classList.toggle('massive',r.level>=16);scene.classList.toggle('monumental',r.level>=22);
 scene.classList.toggle('route-stream',active==='stream');scene.classList.toggle('route-clearing',active==='clearing');
 levelEl.textContent='SCALE '+s.toFixed(2)+'×  //  PRESSURE '+r.pressure;
 stateEl.textContent=state();historyEl.textContent=active.toUpperCase()+'  /  '+(r.history.length?r.history.slice(-3).join('  / '):'BASELINE → READY');
 for(const key of ['stream','clearing']){routeButtons[key].classList.toggle('active',key===active);routeButtons[key].setAttribute('aria-pressed',String(key===active));}
 const other=active==='stream'?'clearing':'stream',echo=routes[other];
 routeNote.textContent=r.notice+'  '+other.toUpperCase()+' waits at '+echo.level+'/25 ('+echo.events+' actions).';
 save();
}
function record(kind){const r=current();r.events++;r.history.push(kind+' '+r.level+' ['+r.pressure+']');r.history=r.history.slice(-32);draw()}
function unlock(oldLevel){const r=current();for(const n of thresholds){if(oldLevel<n&&r.level>=n&&!r.unlocked.includes(n)){r.unlocked.push(n);const name=stages[active].find(([,v])=>v===n)[0];r.notice=active==='stream'?'You reach '+name.toLowerCase()+'. The water carries the effort without asking for a spectacle.':'You break through the '+name.toLowerCase()+'. The clearing opens all at once; the pressure comes with it.';r.history.push('FOUND '+name);r.history=r.history.slice(-32);}}}
function hit(){impact.classList.remove('fire');void impact.offsetWidth;impact.classList.add('fire');f.animate([{transform:'scale(var(--scale))'},{transform:'scale(calc(var(--scale) * 1.08))'},{transform:'scale(var(--scale))'}],{duration:500,easing:'cubic-bezier(.2,.8,.22,1)'});o.animate([{transform:'scale(var(--scale))'},{transform:'scale(.88)'},{transform:'scale(var(--scale))'}],{duration:500,easing:'ease-out'})}
function grow(){const r=current(),before=r.level,step=active==='stream'?1:2;r.level=Math.min(25,r.level+step);r.pressure=Math.min(9,r.pressure+(active==='stream'?1:2));unlock(before);if(r.level>=22&&r.level>r.baseline){r.baseline=r.level;r.pressure=0;record('NEW BASELINE')}else record(active==='stream'?'GROW':'SURGE');hit()}
function run(){const r=current(),before=r.level,step=active==='stream'?2:3,load=active==='stream'?2:3;r.level=Math.min(25,r.level+step);r.pressure=Math.min(9,r.pressure+load);unlock(before);if(r.level>=22){r.baseline=r.level;r.pressure=0;record('RUN → BASELINE')}else record(active==='stream'?'RUN':'BREAKTHROUGH');hit()}
function retreat(){const r=current();if(r.level>r.baseline)r.level--;r.pressure=Math.max(0,r.pressure-1);r.notice=active==='stream'?'You ease back into the current. Nothing you found is lost.':'You step out of the clearing. The canopy stays where it is.';record('RETURN')}
function switchRoute(route){if(route===active)return;active=route;draw()}
function reset(){routes[active]=fresh();record('RESET')}
document.querySelector('#up').onclick=grow;document.querySelector('#down').onclick=retreat;document.querySelector('#run').onclick=run;
routeButtons.stream.onclick=()=>switchRoute('stream');routeButtons.clearing.onclick=()=>switchRoute('clearing');
window.addEventListener('keydown',e=>{if(e.target.closest('button'))return;if(e.key==='ArrowUp'||e.key==='+'||e.key===' '){e.preventDefault();run()}else if(e.key==='ArrowDown'||e.key==='-'){e.preventDefault();retreat()}else if(e.key.toLowerCase()==='r')reset();else if(e.key==='1')switchRoute('stream');else if(e.key==='2')switchRoute('clearing')});
draw();
})();