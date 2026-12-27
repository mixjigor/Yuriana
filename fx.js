(()=>{
let ac;
document.addEventListener('click',()=>{
ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
o.frequency.setValueAtTime(880,t);o.frequency.exponentialRampToValueAtTime(1500,t+.08);
g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);
o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.15);
});
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const sky=document.createElement('div');sky.id='sky';document.body.append(sky);
setInterval(()=>{
if(document.hidden)return;
const m=document.createElement('i');m.className='meteor';
m.style.left=10+Math.random()*100+'vw';m.style.animationDuration=1.2+Math.random()*1.4+'s';
m.onanimationend=()=>m.remove();sky.append(m);
},700);
})();
