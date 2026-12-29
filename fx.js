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
['senang','sedih'].forEach(p=>new Image().src=`img/kitsune/kitsune-${p}.png`);
// confetti + bintang meledak dari bawah, paling tinggi setengah layar
const pesta=()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const warna=['#ff5d8f','#ffd23f','#4cd9ff','#7cff6b','#c58bff','#ff9f43'];
const box=document.createElement('div');
box.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:999';
document.body.append(box);
for(let n=0;n<240;n++){
const p=document.createElement('i'),w=warna[n%warna.length],star=n%4==0,kiri=n%2==0;
p.style.cssText=`position:absolute;top:65%;${kiri?'left':'right'}:-20px;background:${w};`+(star?'width:18px;height:18px;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)':'width:8px;height:13px');
box.append(p);
// ke tengah, naik (puncaknya tidak lewat setengah layar), lalu jatuh
const x=(kiri?1:-1)*innerWidth*(.2+Math.random()*.75),naik=-innerHeight*Math.random()*.15,turun=innerHeight*.45,r=Math.random()*720-360;
p.animate([
{transform:'translate(0,0)',opacity:1,easing:'cubic-bezier(.2,.7,.4,1)'},
{transform:`translate(${x*.75}px,${naik}px) rotate(${r}deg)`,opacity:1,offset:.3,easing:'cubic-bezier(.45,0,.8,.6)'},
{transform:`translate(${x}px,${turun}px) rotate(${r*3}deg)`,opacity:1}
],{duration:2600+Math.random()*1200,fill:'forwards'});
}
setTimeout(()=>box.remove(),3900);
};
window.sfx=ok=>{
if(ok)pesta();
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
