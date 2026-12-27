(()=>{
const app=document.querySelector('#app');
const st=document.createElement('style');
st.textContent='.chara{height:150px;cursor:pointer;animation:napas 3s ease-in-out infinite}.map{position:fixed}.map>.chara{position:absolute;right:0;bottom:0;z-index:2}#app .chara:not(.map>.chara){display:block;margin:8px auto}@keyframes napas{50%{translate:0 -5px}}@media(prefers-reduced-motion:reduce){.chara{animation:none}}';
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
function place(){
obs.disconnect();
const map=app.querySelector('.map'),f=app.querySelector('#f'),end=[...app.querySelectorAll('h2')].find(h=>h.textContent.startsWith('Skor'));
const mark=f&&f.querySelector('.ok,.no');
const next=end?'senang':mark?(mark.classList.contains('ok')?'senang':'sedih'):'idle';
if(map||f||end){
if(map){if(el.parentNode!==map)map.append(el)}
else if(f){if(el.nextSibling!==f)f.before(el)}
else if(el.previousSibling!==end)end.after(el);
if(next!==mood||!el.src){clearTimeout(timer);feel(next)}
}else el.remove();
obs.observe(app,{childList:true,subtree:true});
}
place();
})();
