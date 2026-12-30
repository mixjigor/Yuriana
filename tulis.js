// Latihan menulis kana dan kanji: jiplak huruf samar pakai jari.
(()=>{
const SET={
hira:['Hiragana',[...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん']],
kata:['Katakana',[...'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン']],
kanji:['Kanji',[...'一二三四五六七八九十百千万円日月火水木金土年時分半今人男女子父母友先生学校本車上下中外右左前後東西南北大小高安長新古白山川天気雨花魚食飲見聞読書話言行来出入休立買間毎何名国語電']]};
const css=document.createElement('style');
css.textContent=`
.tl{position:fixed;inset:0;z-index:25;overflow:hidden auto;background:#12143a;color:#f6f4ff;text-align:center;padding:14px}
.tl>div{max-width:400px;margin:0 auto}
.tl .baris{display:flex;gap:8px;margin:10px 0}
.tl .baris button{flex:1;min-width:0;margin:0;padding:10px 4px}
.tl button.off{opacity:.55}
.tl canvas{display:block;width:100%;max-width:340px;aspect-ratio:1;margin:0 auto;background:#fffaf0;border-radius:18px;touch-action:none}
.tl .hasil{min-height:1.5em;margin:8px 0;font-weight:700}`;
document.head.append(css);
window.bukaTulis=()=>{
let jenis='hira',i=0,contoh=true,coret=[],aktif=null;
const el=document.createElement('div');el.className='tl';
el.innerHTML=`<div><div class="baris">${Object.entries(SET).map(([k,v])=>`<button data-j="${k}">${v[0]}</button>`).join('')}</div>
<p class="huruf"></p><canvas width="300" height="300"></canvas><p class="hasil" role="status"></p>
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
el.querySelector('.huruf').textContent=`${huruf()} · ${i+1}/${SET[jenis][1].length}`;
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
const {j,a}=b.dataset,n=SET[jenis][1].length;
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
