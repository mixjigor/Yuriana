(()=>{
let ac;
document.addEventListener('click',()=>{
ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
// woodblock: "tok" kayu pendek
const t=ac.currentTime;
[[820,.3,.07],[1210,.12,.04]].forEach(([f,vol,lama])=>{
const o=ac.createOscillator(),g=ac.createGain();
o.frequency.setValueAtTime(f*1.15,t);o.frequency.exponentialRampToValueAtTime(f,t+.012);
g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.003);g.gain.exponentialRampToValueAtTime(.001,t+lama);
o.connect(g).connect(ac.destination);o.start(t);o.stop(t+lama);
});
});
// suara benar (naik) dan salah (turun)
['senang','sedih'].forEach(p=>new Image().src=`img/kitsune/kitsune-${p}.png`);
window.sfx=ok=>{
// kitsune senang atau sedih di atas lembar hasil
setTimeout(()=>{
const box=document.querySelector('#f');if(!box)return;
const k=new Image();k.className='peek';k.alt='';k.src=`img/kitsune/kitsune-${ok?'senang':'sedih'}.png`;box.prepend(k);
},0);
ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
(ok?[523,659,784,1047]:[311,233,175]).forEach((f,n)=>{
const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.12+n*(ok?.09:.16);
o.type=ok?'triangle':'sawtooth';o.frequency.value=f;
g.gain.setValueAtTime(ok?.2:.1,t);g.gain.exponentialRampToValueAtTime(.001,t+(ok?.25:.3));
o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.35);
});
};
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const sky=document.createElement('div');sky.id='sky';document.body.append(sky);
setInterval(()=>{
if(document.hidden)return;
const m=document.createElement('i');m.className='meteor';
m.style.left=10+Math.random()*100+'vw';m.style.animationDuration=1.2+Math.random()*1.4+'s';
m.onanimationend=()=>m.remove();sky.append(m);
},700);
})();
