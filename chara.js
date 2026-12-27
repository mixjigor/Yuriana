(()=>{
const app=document.querySelector('#app');
const st=document.createElement('style');
st.textContent='.chara{height:150px;cursor:pointer;animation:napas 3s ease-in-out infinite}.banner{position:relative;min-height:140px;padding-right:90px}.banner>.chara{position:absolute;right:8px;bottom:0;height:134px}.ask{display:flex;align-items:center;gap:10px;margin:12px 0}.ask>.chara{flex:none;height:170px}.ask>.jp{flex:1;min-width:0;margin:0;overflow-wrap:anywhere}#app h2+.chara{display:block;margin:8px auto}@keyframes napas{50%{translate:0 -4px}}@media(prefers-reduced-motion:reduce){.chara{animation:none}}';
document.head.append(st);
const src=p=>'char-'+p+'.png';
['idle','kedip','senang','sedih','sapa'].forEach(p=>new Image().src=src(p));
const el=document.createElement('img');el.className='chara';el.alt='Karakter pendamping';
let mood='idle',timer;
const set=p=>el.src=src(p);
const feel=p=>{mood=p;set(p)};
el.onclick=()=>{clearTimeout(timer);const back=mood;set('sapa');timer=setTimeout(()=>set(back),1500)};
setInterval(()=>{if(mood==='idle'&&el.src.endsWith(src('idle'))){set('kedip');timer=setTimeout(()=>set('idle'),160)}},4000);
const obs=new MutationObserver(place);
let ac,heard;
function chime(ok){
ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
(ok?[660,880,1320]:[260,180]).forEach((hz,i)=>{
const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.12+i*(ok?.09:.16);
o.type=ok?'triangle':'square';o.frequency.value=hz;
g.gain.setValueAtTime(ok?.22:.1,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);
o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2);
});
}
function place(){
obs.disconnect();
const map=app.querySelector('.map'),f=app.querySelector('#f'),end=[...app.querySelectorAll('h2')].find(h=>h.textContent.startsWith('Skor'));
const mark=f&&f.querySelector('.ok,.no');
if(mark&&mark!==heard){heard=mark;chime(mark.classList.contains('ok'))}
const next=end?'senang':mark?(mark.classList.contains('ok')?'senang':'sedih'):'idle';
if(map||f||end){
if(map){const bn=map.querySelector('.banner');if(el.parentNode!==bn)bn.append(el)}
else if(f){if(!(app.contains(el)&&el.closest('.ask'))){const q=app.querySelector('.jp'),row=document.createElement('div');row.className='ask';q.before(row);row.append(el,q)}}
else if(el.previousSibling!==end)end.after(el);
if(next!==mood||!el.src){clearTimeout(timer);feel(next)}
}else el.remove();
obs.observe(app,{childList:true,subtree:true});
}
place();
})();
