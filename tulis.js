// Latihan menulis kana (bebas) dan papan tulis untuk soal kanji: jiplak huruf samar pakai jari.
(()=>{
const SET={
hira:['Hiragana',[...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ']],
kata:['Katakana',[...'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ']]};
const css=document.createElement('style');
css.textContent=`
.tl{position:fixed;inset:0;z-index:25;overflow:hidden auto;background:#12143a;color:#f6f4ff;text-align:center;padding:14px}
.tl>div{max-width:400px;margin:0 auto}
.tl .baris{display:flex;gap:8px;margin:10px 0}
.tl .baris button{flex:1;min-width:0;margin:0;padding:10px 4px}
.tl button.off{opacity:.55}
.tl canvas{display:block;width:100%;max-width:340px;aspect-ratio:1;margin:0 auto;background:#fffaf0;border-radius:18px;touch-action:none}
.tl .hasil{min-height:1.5em;margin:8px 0;font-weight:700}
.tl .suara{width:auto;margin:0 0 10px;padding:8px 18px}`;
document.head.append(css);
// papan tulis untuk soal. contoh=false: ditulis dari ingatan, posisi dan ukuran disamakan dulu
window.papanTulis=(c,huruf,contoh)=>{
const g=c.getContext('2d');let coret=[],aktif=null;
const kanvas=()=>{const k=document.createElement('canvas');k.width=k.height=300;return k.getContext('2d',{willReadFrequently:true})};
const gaya=x=>{x.font='240px "Hiragino Sans","Noto Sans JP",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineCap=x.lineJoin='round'};
const garis=(x,l)=>{x.lineWidth=14;for(const s of l){x.beginPath();x.moveTo(...s[0]);for(const p of s)x.lineTo(...p);x.stroke()}};
const gambar=()=>{g.clearRect(0,0,300,300);if(contoh){gaya(g);g.fillStyle='#00000026';g.fillText(huruf,150,160)}g.strokeStyle='#1c1a48';g.lineCap=g.lineJoin='round';garis(g,coret)};
const titik=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*300/r.height]};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);aktif=[titik(e)];coret.push(aktif);gambar()};
c.onpointermove=e=>{if(aktif){aktif.push(titik(e));gambar()}};
c.onpointerup=c.onpointercancel=()=>{aktif=null};
gambar();
const kotak=l=>{const x=l.map(p=>p[0]),y=l.map(p=>p[1]),a=Math.min(...x),b=Math.max(...x),d=Math.min(...y),e=Math.max(...y);return{x:(a+b)/2,y:(d+e)/2,s:Math.max(b-a,e-d,1)}};
return{ada:()=>coret.length>0,hapus:()=>{coret=[];gambar()},kunci:()=>{c.onpointerdown=c.onpointermove=null},
nilai:()=>{
const a=kanvas(),lebar=kanvas(),u=kanvas();gaya(a);gaya(lebar);a.fillText(huruf,150,160);lebar.fillText(huruf,150,160);lebar.lineWidth=contoh?28:44;lebar.strokeText(huruf,150,160);
const A=a.getImageData(0,0,300,300).data;let l=coret;
if(!contoh){const isi=[];for(let p=3;p<A.length;p+=4)if(A[p]>128){const n=(p-3)/4;isi.push([n%300,n/300|0])}
const t=isi.reduce((m,p)=>[Math.min(m[0],p[0]),Math.min(m[1],p[1]),Math.max(m[2],p[0]),Math.max(m[3],p[1])],[300,300,0,0]),H=kotak(coret.flat()),k=(Math.max(t[2]-t[0],t[3]-t[1])-12)/H.s;
l=coret.map(s=>s.map(p=>[(p[0]-H.x)*k+(t[0]+t[2])/2,(p[1]-H.y)*k+(t[1]+t[3])/2]))}
garis(u,l);
const L=lebar.getImageData(0,0,300,300).data,U=u.getImageData(0,0,300,300).data;let h=0,kena=0,n=0,dalam=0;
for(let p=3;p<A.length;p+=4){if(A[p]>128){h++;if(U[p]>128)kena++}if(U[p]>128){n++;if(L[p]>128)dalam++}}
return n?Math.round(Math.min(kena/h/(contoh?.7:.55),1)*(dalam/n)*100):0}};
};
window.bukaTulis=()=>{
let jenis='hira',i=0,contoh=true,coret=[],aktif=null;
const el=document.createElement('div');el.className='tl';
el.innerHTML=`<div><div class="baris">${Object.entries(SET).map(([k,v])=>`<button data-j="${k}">${v[0]}</button>`).join('')}</div>
<p class="huruf"></p><button class="suara">🔊 Dengarkan</button><canvas width="300" height="300"></canvas><p class="hasil" role="status"></p>
<div class="baris"><button data-a="hapus">Hapus</button><button data-a="contoh"></button><button data-a="cek">Cek</button></div>
<div class="baris"><button data-a="prev">‹ Sebelum</button><button data-a="next">Lanjut ›</button></div>
<div class="baris"><button data-a="tutup">✕ Tutup</button></div></div>`;
document.body.append(el);
const c=el.querySelector('canvas'),g=c.getContext('2d'),hasil=el.querySelector('.hasil');
const huruf=()=>SET[jenis][1][i];
const kanvas=()=>{const k=document.createElement('canvas');k.width=k.height=300;return k.getContext('2d',{willReadFrequently:true})};
const tulisHuruf=x=>{x.font='240px "Hiragino Sans","Noto Sans JP",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(huruf(),150,160)};
const garis=x=>{x.lineCap=x.lineJoin='round';x.lineWidth=14;for(const s of coret){x.beginPath();x.moveTo(...s[0]);for(const p of s)x.lineTo(...p);x.stroke()}};
const gambar=()=>{
g.clearRect(0,0,300,300);
g.strokeStyle='#d8cbb0';g.lineWidth=1;g.setLineDash([6,6]);g.beginPath();g.moveTo(150,0);g.lineTo(150,300);g.moveTo(0,150);g.lineTo(300,150);g.stroke();g.setLineDash([]);
if(contoh){g.fillStyle='#00000026';tulisHuruf(g)}
g.strokeStyle='#1c1a48';garis(g)};
const tampil=()=>{
el.querySelector('.huruf').textContent=`${huruf()} (${ROMAJI[huruf()]}) · ${i+1}/${SET[jenis][1].length}`;
el.querySelector('.suara').dataset.say=huruf();
el.querySelector('[data-a=contoh]').textContent=contoh?'Sembunyikan':'Contoh';
el.querySelectorAll('[data-j]').forEach(b=>b.classList.toggle('off',b.dataset.j!==jenis));
hasil.textContent='';gambar()};
// nilai kasar: seberapa banyak huruf tertutup, dan seberapa banyak coretan keluar garis
const cek=()=>{
if(!coret.length)return hasil.textContent='Tulis dulu ya.';
const a=kanvas(),lebar=kanvas(),u=kanvas();
tulisHuruf(a);tulisHuruf(lebar);lebar.lineWidth=28;lebar.lineJoin='round';lebar.font=a.font;lebar.textAlign='center';lebar.textBaseline='middle';lebar.strokeText(huruf(),150,160);garis(u);
const [A,L,U]=[a,lebar,u].map(x=>x.getImageData(0,0,300,300).data);
let h=0,kena=0,t=0,dalam=0;
for(let p=3;p<A.length;p+=4){if(A[p]>128){h++;if(U[p]>128)kena++}if(U[p]>128){t++;if(L[p]>128)dalam++}}
const n=Math.round(Math.min(kena/h/.7,1)*(dalam/t)*100);
hasil.textContent=`Nilai ${n}: ${n>=80?'Bagus!':n>=55?'Lumayan, rapikan lagi.':'Coba lagi.'}`};
const titik=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*300/r.height]};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);aktif=[titik(e)];coret.push(aktif);gambar()};
c.onpointermove=e=>{if(aktif){aktif.push(titik(e));gambar()}};
c.onpointerup=c.onpointercancel=()=>{aktif=null};
el.querySelectorAll('button').forEach(b=>b.onclick=()=>{
const {j,a,say}=b.dataset,n=SET[jenis][1].length;
if(say)return;
if(a==='tutup')return el.remove();
if(a==='cek')return cek();
if(a==='contoh'){contoh=!contoh;return tampil()}
if(j){jenis=j;i=0}
if(a==='next')i=(i+1)%n;
if(a==='prev')i=(i+n-1)%n;
coret=[];tampil()});
tampil();
};
})();
