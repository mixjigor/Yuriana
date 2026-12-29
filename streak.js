// Halaman animasi api streak. Dipanggil: showStreak(streakLama, streakBaru, lanjut)
(()=>{
const css=document.createElement('style');
css.textContent=`
.sk{position:fixed;inset:0;z-index:30;overflow:hidden auto;display:flex;flex-direction:column;align-items:center;padding:24px 22px calc(22px + env(safe-area-inset-bottom));background:radial-gradient(circle at 50% 34%,#5a2a5e,#1c1a48 55%,#12143a);color:#fff;text-align:center;animation:sk-buka .3s ease-out}
.sk-isi{margin:auto 0;width:100%;max-width:420px}
.sk-api{position:relative;width:200px;height:230px;margin:0 auto}
.sk-api svg{position:relative;width:100%;height:100%;overflow:visible;filter:grayscale(1) brightness(.6);transform-origin:50% 100%}
.sk-api path{transform-box:fill-box;transform-origin:50% 100%}
.sk.nyala .sk-api svg{filter:drop-shadow(0 0 26px #ff7a1a);animation:sk-meledak .7s cubic-bezier(.3,1.7,.5,1)}
.sk.nyala .l1{animation:sk-goyang .9s ease-in-out infinite alternate}
.sk.nyala .l2{animation:sk-goyang .65s ease-in-out infinite alternate-reverse}
.sk.nyala .l3{animation:sk-goyang .45s ease-in-out infinite alternate}
.sk.nyala .sk-api::after{content:'';position:absolute;left:50%;top:60%;width:120px;height:120px;margin:-60px;border:4px solid #ffc14d;border-radius:50%;animation:sk-cincin .8s ease-out forwards;pointer-events:none}
.sk-api i{position:absolute;left:50%;top:65%;width:9px;height:9px;border-radius:50%;background:#ffc14d;opacity:0}
.sk.nyala .sk-api i{animation:sk-percik 1.3s var(--d) ease-out infinite}
.sk-angka{height:96px;overflow:hidden;font-size:80px;line-height:96px;font-weight:800;color:#ffd36b;font-variant-numeric:tabular-nums}
.sk-angka div{transition:translate .5s cubic-bezier(.3,1.5,.5,1)}
.sk-angka span{display:block}
.sk.nyala .sk-angka div{translate:0 -96px}
.sk h2{margin:0;font-size:1.5rem}.sk p{margin:6px 0 0;color:#d3cef0}
.sk-minggu{display:flex;justify-content:space-between;margin:26px 0 8px;padding:14px 12px;border-radius:20px;background:#ffffff14}
.sk-minggu div{font-size:.75rem;color:#d3cef0}
.sk-minggu b{display:grid;place-items:center;width:32px;height:32px;margin-top:6px;border-radius:50%;background:#ffffff1f;color:#3a1600}
.sk-minggu .on b,.sk.nyala .sk-minggu .kini b{background:#ffab33}
.sk.nyala .sk-minggu .kini b{animation:sk-cap .5s .4s cubic-bezier(.3,2,.5,1) backwards}
.sk button{max-width:420px;flex:none}
@keyframes sk-buka{from{opacity:0}}
@keyframes sk-meledak{from{scale:.5}}
@keyframes sk-goyang{from{transform:skewX(-4deg) scaleY(.96)}to{transform:skewX(4deg) scaleY(1.05)}}
@keyframes sk-cincin{from{scale:.4;opacity:1}to{scale:2.4;opacity:0}}
@keyframes sk-percik{0%{translate:0 0;opacity:1}100%{translate:var(--x) -150px;opacity:0;scale:.2}}
@keyframes sk-cap{from{scale:0}}
@media(prefers-reduced-motion:reduce){.sk,.sk *,.sk *::after{animation:none!important;transition:none!important}}`;
document.head.append(css);

// audio dibuka saat layar diketuk, supaya tidak diblokir browser
let ac;
const buka=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}};
document.addEventListener('click',buka,true);
function suara(){
try{
buka();
[392,523,659,784,1047].forEach((f,n)=>{
const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+n*.08;
o.type='triangle';o.frequency.value=f;
g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);
o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.4);
});
}catch(e){}
}

window.showStreak=(lama,baru,lanjut)=>{
const tgl=new Date(Date.now()).toLocaleDateString('en-CA',{timeZone:'Asia/Jakarta'});
const kini=(new Date(tgl+'T00:00:00Z').getUTCDay()+6)%7; // Senin = 0
const minggu=['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map((h,i)=>{
const aktif=i<=kini&&kini-i<baru;
return`<div class="${i===kini?'kini':aktif?'on':''}">${h}<b>${aktif?'✓':''}</b></div>`}).join('');
const percik=Array.from({length:12},(_,i)=>`<i style="--x:${(i%2?1:-1)*(20+i*7)}px;--d:${(i*.11).toFixed(2)}s"></i>`).join('');
const el=document.createElement('div');el.className='sk';
el.innerHTML=`<div class="sk-isi">
<div class="sk-api" aria-hidden="true">${percik}<svg viewBox="0 0 100 120">
<path class="l1" fill="#ff5a1f" d="M52 2C58 26 90 40 90 76C90 101 72 118 50 118S10 101 10 76C10 60 18 49 26 40C27 50 31 56 37 58C32 36 42 16 52 2Z"/>
<path class="l2" fill="#ffa21f" d="M52 40C56 58 76 66 76 88C76 105 64 116 50 116S24 105 24 88C24 76 30 70 35 63C36 70 39 74 44 75C41 62 45 50 52 40Z"/>
<path class="l3" fill="#ffe27a" d="M50 72C54 84 64 89 64 100C64 109 58 115 50 115S36 109 36 100C36 89 46 84 50 72Z"/>
</svg></div>
<div class="sk-angka" aria-hidden="true"><div><span>${lama}</span><span>${baru}</span></div></div>
<h2 role="status">Streak ${baru} hari!</h2>
<p>${baru===1?'Api kamu menyala. Belajar lagi besok supaya terus bertambah.':'Belajar lagi besok supaya apinya tidak padam.'}</p>
<div class="sk-minggu">${minggu}</div></div>
<button>Lanjut</button>`;
document.body.append(el);
setTimeout(()=>{if(!el.isConnected)return;el.classList.add('nyala');suara();navigator.vibrate?.([40,60,80])},600);
el.querySelector('button').onclick=()=>{el.remove();lanjut()};
};
})();

// TES: buka web dengan #tes lalu ketuk layar sekali. Hapus baris ini setelah selesai tes.
if(location.hash==='#tes')document.addEventListener('click',()=>showStreak(4,5,()=>{}),{once:true});
