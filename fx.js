(()=>{
let ac;
document.addEventListener('click',()=>{
ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
o.frequency.setValueAtTime(880,t);o.frequency.exponentialRampToValueAtTime(1500,t+.08);
g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);
o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.15);
});
// suara benar (naik) dan salah (turun)
['manjat','senang','sedih'].forEach(p=>new Image().src=`kitsune-${p}.png`);
window.sfx=ok=>{
// kitsune manjat dulu di atas lembar hasil, lalu senang atau sedih
setTimeout(()=>{
const box=document.querySelector('#f');if(!box)return;
const k=new Image();k.className='peek';k.alt='';k.src='kitsune-manjat.png';box.prepend(k);
setTimeout(()=>{k.src=`kitsune-${ok?'senang':'sedih'}.png`;k.classList.add('up')},800);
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
