// Misi harian + papan guild. Di-reset tiap ganti hari (WIB).
// Hadiah: semua misi hari itu selesai = 1 peti berisi barang acak.
const MISI=[
{id:'satu',judul:'Petualang Pemula',isi:'Selesaikan 1 planet hari ini.',key:'n',target:1},
{id:'tiga',judul:'Penjelajah Semesta',isi:'Selesaikan 3 planet hari ini.',key:'n',target:3},
{id:'benar',judul:'Pemburu Jawaban',isi:'Kumpulkan 30 jawaban benar hari ini.',key:'benar',target:30},
{id:'sempurna',judul:'Tanpa Cela',isi:'Selesaikan 1 planet tanpa satu pun salah.',key:'sempurna',target:1}];
const misiHari=me=>me.misi?.day===day(0)?me.misi:{day:day(0),n:0,benar:0,sempurna:0,done:[]};
// dipanggil setiap satu latihan selesai
function majuMisi(me,benar,total){
const m=misiHari(me),baru={day:m.day,n:m.n+1,benar:m.benar+benar,sempurna:m.sempurna+(benar===total?1:0),done:[...m.done]};
const beres=MISI.filter(x=>!baru.done.includes(x.id)&&baru[x.key]>=x.target);
baru.done.push(...beres.map(x=>x.id));
return{misi:baru,beres,bonus:0};
}
function papanMisi(me){
const m=misiHari(me),sisa=MISI.filter(x=>!m.done.includes(x.id));
return`<div class="gd"><i class="gd-bendera kiri">⚔</i><i class="gd-bendera kanan">✦</i><i class="gd-lampu kiri"></i><i class="gd-lampu kanan"></i>
<div class="gd-isi"><button class="gd-balik" data-tab="home">‹ Peta</button><h1>Serikat Yuriana</h1>
<div class="gd-papan"><h2>PAPAN MISI</h2><div class="gd-grid">${sisa.length?sisa.map(x=>`<button class="gd-kertas" data-m="${x.id}"><b>${x.judul}</b><span></span><span></span><em>📜 Misi</em></button>`).join(''):'<p>Semua misi hari ini selesai! Misi baru dipasang besok.</p>'}</div></div>
<p class="gd-event">✦ EVENT ✦<br>Hadiah limited peti akan diubah setiap minggu.</p>
<p class="gd-info">Selesai ${m.done.length}/${MISI.length} · misi baru tiap jam 00.00 WIB</p><div class="gd-cara"><b>Cara dapat hadiah</b><ol><li>Ketuk kertas untuk melihat misinya.</li><li>Selesaikan latihan di Peta sampai misinya tercapai. Kertasnya akan hilang.</li><li>Setelah semua ${MISI.length} misi selesai, kamu dapat 1 peti. Ketuk 3 kali untuk dapat hadiah acak: 150–300 koin atau 1 barang limited.</li><li>Pajang barangmu di Etalase pada halaman Profil.</li></ol><small>Peti hari ini harus dibuka sebelum jam 00.00 WIB.</small></div>${isiPeti(me)}</div></div>`;
}
function pasangMisi(me){
const m=misiHari(me);
document.querySelectorAll('.gd-peti').forEach(b=>b.onclick=bukaPeti);
document.querySelectorAll('[data-m]').forEach(k=>k.onclick=()=>{
const x=MISI.find(y=>y.id===k.dataset.m),ada=Math.min(m[x.key],x.target),el=document.createElement('div');
el.className='gd-buka';
el.innerHTML=`<div class="gd-besar" role="dialog"><h2>${x.judul}</h2><p>${x.isi}</p><progress max="${x.target}" value="${ada}"></progress><p>${ada} / ${x.target}</p><p><b>Selesaikan semua misi untuk dapat 🎁 1 peti</b></p><button>Tutup</button></div>`;
document.querySelector('.gd').append(el);
const b=el.firstElementChild,a=k.getBoundingClientRect(),z=b.getBoundingClientRect();
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)b.animate([{transform:`translate(${a.left+a.width/2-z.left-z.width/2}px,${a.top+a.height/2-z.top-z.height/2}px) scale(${a.width/z.width}) rotate(-4deg)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.3,1.3,.5,1)'});
el.onclick=e=>{if(e.target===el||e.target.tagName==='BUTTON')el.remove()};
});
}
(()=>{
const css=document.createElement('style');
css.textContent=`
.gd{position:fixed;inset:0;z-index:20;overflow:hidden auto;color:#fbe9c6;text-align:center;background:linear-gradient(#0000 76%,#1c1009 76% 77%,#0000 77%),radial-gradient(ellipse at 50% 35%,#ffb45a30,#0000 60%),repeating-linear-gradient(90deg,#4a2c19 0 54px,#2a170c 54px 58px,#553420 58px 112px,#2a170c 112px 116px)}
.gd-isi{position:relative;max-width:440px;margin:0 auto;padding:16px 18px 28px}
.gd h1{margin:18px 40px 16px;font-family:Georgia,serif;font-size:1.5rem;text-shadow:0 2px 0 #000}
.gd .gd-balik{display:block;width:auto;margin:0;padding:8px 14px;background:#2a170ccc;border:1px solid #d9a94a;border-radius:10px;color:#fbe9c6}
.gd-papan{position:relative;padding:14px 14px 20px;border:12px solid #6b3f1f;border-radius:14px;background:radial-gradient(#0003 1px,#0000 2px) 0 0/9px 9px,#a9743f;box-shadow:0 0 0 3px #d9a94a,0 14px 30px #000a,inset 0 0 26px #0007}
.gd-papan h2{display:inline-block;margin:0 0 16px;padding:4px 18px;font-size:1rem;letter-spacing:.15em;background:#4a2710;border:2px solid #d9a94a;border-radius:6px}
.gd-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px 14px}
.gd-grid p{grid-column:1/-1;padding:30px 6px;color:#2b1606;font-weight:700}
.gd .gd-kertas{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;min-height:134px;margin:0;padding:22px 8px 10px;background:#f3e2b8;color:#3b220c;border:0;border-radius:3px;box-shadow:2px 5px 8px #0007;font-family:Georgia,serif;rotate:-3deg}
.gd .gd-kertas:nth-child(even){rotate:2.5deg}
.gd-kertas::before{content:'';position:absolute;top:6px;left:50%;width:13px;height:13px;margin-left:-6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9a8a,#a5151f 70%);box-shadow:1px 3px 3px #0006}
.gd-kertas span{display:block;width:70%;height:3px;background:#3b220c33}
.gd-kertas em{margin-top:auto;font-style:normal;font-weight:700}
.gd-info{font-size:.8rem;margin-top:18px;text-shadow:0 1px 2px #000}
.gd-buka{position:fixed;inset:0;z-index:2;display:grid;place-items:center;padding:24px;background:#0009}
.gd-besar{width:100%;max-width:320px;padding:26px 22px;background:radial-gradient(#fbefce,#e8cf98);color:#3b220c;border-radius:6px;box-shadow:0 20px 40px #000b;font-family:Georgia,serif}
.gd-besar progress{width:100%}
.gd .gd-besar button{background:#6b3f1f;color:#fbe9c6}
.gd-bendera{position:absolute;top:0;width:38px;height:120px;padding-top:40px;font-style:normal;font-size:1.2rem;color:#ffd36b;background:#8e1f2c;border-inline:3px solid #d9a94a;clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)}
.gd-bendera.kiri{left:6px;top:64px}.gd-bendera.kanan{right:6px;top:64px;background:#1f3a7a}
.gd-lampu{position:absolute;top:18px;right:28px;width:16px;height:22px;border-radius:6px;background:#ffcf6b;box-shadow:0 0 30px 14px #ffa83a66}
.gd-lampu.kiri{display:none}
.gd-bendera+.gd-bendera~.gd-isi{padding-inline:48px}
@media(max-width:420px){.gd-grid{gap:16px 10px}.gd-bendera{width:30px}.gd-bendera+.gd-bendera~.gd-isi{padding-inline:38px}}`;
document.head.append(css);
})();

// ===== PETI HADIAH (muncul kalau semua misi harian selesai) =====
// Tambah barangmu di sini. Ganti event: JANGAN hapus barang lama (nanti hilang dari pemiliknya),
// cukup tambahkan arsip:true supaya tidak keluar lagi dari peti.
// Gambar ditaruh di folder hadiah/. Kalau gambarnya belum ada, emojinya yang tampil.
const HADIAH=[
{id:'pedang',nama:'Pedang kekosongan',gambar:'hadiah/pedang-kekosongan.png',emoji:'🗡️'},
{id:'bingkai1',bingkai:true,foto:1.18,pas:'width:148%;translate:-52.5% -48.2%',nama:'Violet',gambar:'hadiah/bingkai-violet.png',emoji:'♠️'},
{id:'bingkai2',bingkai:true,foto:1.03,pas:'width:148%;translate:-49.8% -47.6%',nama:'German',gambar:'hadiah/bingkai-german.png',emoji:'🌸'}];
const lihat=x=>x.gambar?`<img src="${x.gambar}" alt="" onerror="this.replaceWith('${x.emoji}')">`:x.emoji;
// 1 peti per hari, hanya kalau SEMUA misi selesai
const sudahBuka=(u,hari)=>String(u.peti||'').startsWith(hari);
const bisaBuka=u=>{const m=misiHari(u);return MISI.every(x=>m.done.includes(x.id))&&!sudahBuka(u,m.day)};
function isiPeti(me){
const punya=(me.koleksi||[]).map(id=>HADIAH.find(x=>x.id===id)).filter(Boolean),unik=[...new Set(punya)];
return (bisaBuka(me)?'<button class="gd-peti"><i class="peti"></i><span>Buka peti hadiah</span></button>':sudahBuka(me,misiHari(me).day)?'<p class="gd-info">Peti hari ini sudah dibuka. Kembali besok!</p>':'')
+(unik.length?`<p class="gd-info">Koleksimu: ${unik.map(x=>`<span class="gd-item" title="${x.nama}">${lihat(x)}×${punya.filter(y=>y===x).length}</span>`).join(' ')}</p>`:'');
}
// suara dibuat langsung di HP, tanpa file audio
let ctxPeti;
function audioPeti(){try{ctxPeti=ctxPeti||new(window.AudioContext||window.webkitAudioContext)();ctxPeti.resume();return ctxPeti}catch(e){return null}}
function bising(ac,mulai,lama,keras,dari,ke){
const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*lama),ac.sampleRate),d=buf.getChannelData(0);
for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=buf;
f.type='lowpass';f.frequency.setValueAtTime(dari,mulai);f.frequency.exponentialRampToValueAtTime(ke,mulai+lama);
g.gain.setValueAtTime(keras,mulai);g.gain.exponentialRampToValueAtTime(.001,mulai+lama);
s.connect(f).connect(g).connect(ac.destination);s.start(mulai);
}
function nada(ac,tipe,dari,ke,mulai,lama,keras){
const o=ac.createOscillator(),g=ac.createGain();o.type=tipe;
o.frequency.setValueAtTime(dari,mulai);o.frequency.exponentialRampToValueAtTime(ke,mulai+lama);
g.gain.setValueAtTime(keras,mulai);g.gain.exponentialRampToValueAtTime(.001,mulai+lama);
o.connect(g).connect(ac.destination);o.start(mulai);o.stop(mulai+lama);
}
function suaraGetar(n){
const ac=audioPeti();navigator.vibrate?.(60+n*60);if(!ac)return;
for(let i=0;i<5+n*2;i++){const t=ac.currentTime+i*.055;bising(ac,t,.05,.15+n*.07,2500,500);nada(ac,'square',150+n*40,90,t,.04,.08)}
}
function suaraLedak(){
const ac=audioPeti();navigator.vibrate?.([120,40,220]);if(!ac)return;const t=ac.currentTime;
bising(ac,t,.9,.7,6000,100);nada(ac,'sine',160,35,t,.7,.8);
[523,659,784,1047,1319].forEach((f,i)=>nada(ac,'triangle',f,f,t+.18+i*.08,.5,.18));
}
function ledakan(induk){
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const wadah=document.createElement('span');wadah.className='ledak';induk.append(wadah);
const taruh=(kelas,gerak,opsi)=>{const i=document.createElement('i');i.className=kelas;wadah.append(i);i.animate(gerak,{fill:'forwards',...opsi});return i};
taruh('kilat',[{opacity:1},{opacity:0}],{duration:450});
taruh('cincin',[{transform:'scale(0)',opacity:1},{transform:'scale(9)',opacity:0}],{duration:700,easing:'ease-out'});
const warna=['#ffd86b','#ff6a7a','#7fd0ff','#a77bff','#7dffb0','#fff'];
for(let k=0;k<60;k++){const a=Math.random()*Math.PI*2,r=90+Math.random()*220,x=Math.cos(a)*r,y=Math.sin(a)*r;
taruh('serpih',[{transform:'none',opacity:1},{transform:`translate(${x}px,${y}px) rotate(${r*3}deg)`,opacity:1,offset:.6},{transform:`translate(${x*1.15}px,${y+160}px) rotate(${r*5}deg)`,opacity:0}],{duration:1100+Math.random()*600,easing:'cubic-bezier(.15,.7,.4,1)'}).style.background=warna[k%warna.length]}
setTimeout(()=>wadah.remove(),1900);
}
function bukaPeti(){
const el=document.createElement('div');el.className='peti-layar';
el.innerHTML='<div><i class="peti besar"></i><p role="status">Ketuk peti 3 kali</p></div>';
document.body.append(el);
const peti=el.querySelector('.peti'),teks=el.querySelector('p');let n=0,sibuk=false;
const getar=k=>peti.animate([0,-k,k,-k,k,0].map(d=>({transform:`translateX(${d}px) rotate(${d/2}deg)`})),{duration:420});
getar(8);
peti.onclick=async()=>{
if(sibuk||n>=3)return;
n++;getar(6+n*6);suaraGetar(n);
if(n<3)return teks.textContent=`${3-n} kali lagi…`;
sibuk=true;teks.textContent='Membuka…';
// 50% koin (150-300), 50% barang
const koin=Math.random()<.5?150+Math.floor(Math.random()*151):0,isi=HADIAH.filter(h=>!h.arsip),x=koin?null:isi[Math.random()*isi.length|0];
try{await db.runTransaction(async t=>{const u=(await t.get(userRef())).data(),m=misiHari(u);
if(!bisaBuka(u))throw new Error('Peti belum bisa dibuka');
t.update(userRef(),koin?{peti:m.day,coins:(u.coins||0)+koin}:{peti:m.day,koleksi:[...(u.koleksi||[]),x.id]})});
el.firstElementChild.innerHTML=`<div class="hadiah">${koin?'🪙':lihat(x)}</div><h2>${koin?'+'+koin+' Yuri Koin':x.nama}</h2>${koin?'':'<span class="lim-w"><span class="limited">LIMITED</span></span>'}<button>Ambil</button>`;
suaraLedak();ledakan(el);
el.querySelector('.hadiah').animate([{transform:'scale(0) translateY(60px)'},{transform:'scale(1.25)'},{transform:'none'}],{duration:600});
}catch(e){el.firstElementChild.innerHTML=`<p>${e.message}</p><button>Tutup</button>`}
el.querySelector('button').onclick=()=>{el.remove();home()};
};
}
(()=>{const css=document.createElement('style');css.textContent=`
.gd-event{margin:16px 0 0;padding:10px 12px;font-size:.85rem;font-weight:700;color:#dff3ff;background:#0d1f4ddd;border:1px solid #7fd0ff;border-radius:12px;box-shadow:0 0 12px #4fb4ff88}
.ledak{position:fixed;inset:0;overflow:hidden;pointer-events:none}.ledak i{position:absolute;left:50%;top:42%}
.ledak .kilat{inset:0;background:radial-gradient(circle at 50% 42%,#fff,#ffd86bcc 30%,#0000 70%)}
.ledak .cincin{width:60px;height:60px;margin:-30px;border:5px solid #ffd86b;border-radius:50%}
.ledak .serpih{width:9px;height:14px;border-radius:2px}
.peti{display:block;position:relative;width:90px;height:66px;margin:0 auto;border-radius:22px 22px 8px 8px;border:4px solid #e8b84a;background:linear-gradient(#8a4f22 40%,#e8b84a 40% 48%,#6b3a17 48%);box-shadow:0 8px 16px #0008;cursor:pointer}
.peti::after{content:'';position:absolute;left:50%;top:30%;width:16px;height:20px;margin-left:-8px;background:#ffd86b;border:2px solid #7a5200;border-radius:4px}
.peti.besar{scale:1.8;margin:50px auto}
.gd .gd-peti{display:block;width:auto;margin:18px auto 0;padding:12px 24px;background:none;border:0;color:#ffd86b;font-weight:700}
.gd-peti .peti{margin-bottom:8px}
.gd-item{display:inline-block;font-size:1.6rem;vertical-align:middle}.gd-item img{width:40px;height:40px;object-fit:contain}
.peti-layar{position:fixed;inset:0;z-index:30;overflow:auto;padding:20px;display:grid;place-items:center;background:#000d;color:#fbe9c6;text-align:center}
.peti-layar .hadiah{font-size:6rem}.hadiah img{width:180px;height:180px;object-fit:contain}`;document.head.append(css)})();

// ===== ETALASE PROFIL (3 tempat pajangan, bisa dilihat orang lain) =====
// semua barang yang bisa dipajang: dari Toko dan dari peti (limited)
const LIMITED=HADIAH.map(h=>({...h,name:h.nama,info:h.bingkai?'Bingkai foto profil dari peti misi':'Hadiah dari peti misi',limited:true,img:h.bingkai?h.gambar:undefined}));
const labelLimited=x=>x.limited?'<span class="lim-w"><span class="limited">LIMITED</span></span>':'';
const barangPunya=me=>[...ITEMS.filter(x=>owned(me,x.id)),...LIMITED.filter(x=>isDev||(me.koleksi||[]).includes(x.id))];
function etalase(isi=[],punyaku){
return`<div class="etalase"><b>✦ Etalase ✦</b><div>${[0,1,2].map(i=>{const x=[...ITEMS,...LIMITED].find(h=>h.id===isi[i]),t=punyaku?'button':'span';
return`<${t} class="rak"${punyaku?` data-rak="${i}"`:''}>${x?`${art(x)}<small>${x.name}</small>${labelLimited(x)}`:punyaku?'＋<small>Pajang</small>':'<small>Kosong</small>'}</${t}>`}).join('')}</div></div>`;
}
function pasangEtalase(me){
document.querySelectorAll('[data-rak]').forEach(r=>r.onclick=()=>{
const i=+r.dataset.rak,punya=barangPunya(me),el=document.createElement('div');
el.className='peti-layar';
el.innerHTML=`<div><h2>Pilih barang</h2>${punya.length?punya.map(x=>`<button data-id="${x.id}">${art(x)} ${x.name} ${labelLimited(x)}</button>`).join(''):'<p>Belum punya barang. Beli di Toko atau buka peti dari Misi.</p>'}<button data-id="">Kosongkan</button><button data-batal>Batal</button></div>`;
document.body.append(el);
el.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
if(b.hasAttribute('data-batal'))return el.remove();
const id=b.dataset.id,pajang=[0,1,2].map(n=>(me.pajang||[])[n]||'');
// satu barang hanya di satu rak
if(id)pajang.forEach((v,n)=>{if(v===id)pajang[n]=''});
pajang[i]=id;
try{await userRef().update({pajang});me.pajang=pajang;el.remove();
document.querySelector('.etalase').outerHTML=etalase(pajang,true);pasangEtalase(me);
db.collection('board').doc(fa.currentUser.uid).update({pajang}).catch(()=>{});
}catch(e){alert(e.message)}
});
});
}
(()=>{const css=document.createElement('style');css.textContent=`
.etalase{margin:14px 0;padding:12px;text-align:center;background:#262955eb;border:2px solid #d9a94a;border-radius:16px;color:#f6f4ff}
.etalase>div{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}
.etalase .rak{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:auto;min-width:0;min-height:88px;margin:0;padding:6px;font-size:2rem;background:#12143a;color:#f6f4ff;border:0;border-bottom:4px solid #d9a94a;border-radius:10px}
.etalase small{font-size:.68rem}.etalase img{width:52px;height:52px;object-fit:contain}
.peti-layar button[data-id] .art{display:inline-block;width:32px;height:32px;margin:0 8px 0 0;vertical-align:middle}
.avw.lim .ava.ava{transform:scale(var(--foto,.92));border:0;box-shadow:none}
nav{z-index:10}
.center .avw.lim{margin:44px 0 40px}
.etalase .rak .art{width:48px;height:48px;margin:0 auto}.etalase .rak .art.komet{width:36px;height:36px;margin:6px auto}
.art.lim{font-style:normal;font-size:2rem;text-align:center;border-radius:0}.art.lim img{width:100%;height:100%;object-fit:contain}
.limited{display:inline-block;padding:1px 9px;font-size:.6rem;font-weight:800;letter-spacing:.18em;line-height:1.6;color:#dff6ff;text-shadow:0 0 6px #4fb4ff;border:2px solid transparent;border-radius:3px 12px;background:linear-gradient(#08153a,#102c6b) padding-box,linear-gradient(110deg,#1c63ff 35%,#e9fbff 50%,#1c63ff 65%) 0 0/250% 100% border-box;animation:kilau 2.2s linear infinite}
.limited::before{content:'◆ ';font-size:.8em;color:#7fd0ff}
.lim-w{display:inline-block;filter:drop-shadow(0 0 5px #4fb4ff);animation:nyala-biru 1.6s ease-in-out infinite}
@keyframes nyala-biru{50%{filter:drop-shadow(0 0 11px #7fd0ff)}}`;document.head.append(css)})();
(()=>{const css=document.createElement('style');css.textContent='.gd-cara{margin-top:14px;padding:12px 14px;text-align:left;font-size:.85rem;line-height:1.45;background:#2a170ce6;border:1px solid #d9a94a;border-radius:12px}.gd-cara ol{margin:6px 0;padding-left:20px}';document.head.append(css)})();
