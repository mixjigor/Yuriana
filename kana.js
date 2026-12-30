// Suara kana dan latihan Hiragana / Katakana berhadiah XP + koin.
// Suara memakai suara Jepang bawaan HP (tanpa file audio).
const suaraJepang=()=>window.speechSynthesis?.getVoices().find(v=>/^ja([-_]|$)/i.test(v.lang));
const bisaSuara=()=>!!window.speechSynthesis&&(!speechSynthesis.getVoices().length||!!suaraJepang());
window.speechSynthesis?.getVoices(); // daftar suara dimuat belakangan di sebagian HP
function ucap(huruf){
if(!bisaSuara())return alert('HP ini belum punya suara bahasa Jepang. Pasang dulu di pengaturan text-to-speech.');
// dibaca sebagai katakana supaya は tidak jadi "wa" dan へ tidak jadi "e"
const u=new SpeechSynthesisUtterance(huruf.replace(/[\u3041-\u3096]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)));
u.lang='ja-JP';u.rate=.8;const v=suaraJepang();if(v)u.voice=v;
speechSynthesis.cancel();speechSynthesis.speak(u);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)ucap(b.dataset.say)});

// [nama, tabel, nomor baris]. Urutan jangan diubah: id-nya dipakai di firestore.rules.
const GRUP=[['A · K','KANA',[0,1]],['S · T','KANA',[2,3]],['N · H','KANA',[4,5]],['M · Y','KANA',[6,7]],['R · W · N','KANA',[8,9,10]],['G · Z','DAKU',[0,1]],['D · B · P','DAKU',[2,3,4]]];
const JENIS={hira:'Hiragana',kata:'Katakana'};
function latihanKana(){
return Object.keys(JENIS).flatMap(j=>GRUP.map(([nama,tabel,baris],n)=>{
const set=tabel==='KANA'?KANA:DAKU,huruf=baris.flatMap(b=>[...set[j][b]]).filter(c=>c!=='-');
return{id:`kana-${j}-${n+1}`,jenis:j,nama,dakuon:tabel==='DAKU',title:`${JENIS[j]} ${nama}`,
items:huruf.map(c=>[c,ROMAJI[c],ROMAJI[c],`${c} = ${ROMAJI[c]}`,'',null,'kana'])};
}));
}
function halamanKana(me){
const daftarLatihan=latihanKana().filter(l=>l.jenis===kana).map(l=>{const best=me.best[l.id]||0,n=l.items.length;
return`<button class="${best===n?'done':''}" data-latih="${l.id}">${l.nama}<small>${best===n?'✓ Tamat':`${best}/${n} · sisa +${(n-best)*5} XP`}</small></button>`}).join('');
return`<h1>Kana</h1><button id="tl">✍️ Latihan Menulis</button><div class="chips">${Object.entries(JENIS).map(([k,v])=>`<button data-kana="${k}" class="${kana===k?'on':''}">${v}</button>`).join('')}</div>
<h2>Latihan ${JENIS[kana]}</h2><p class="sub">Tiap jawaban benar yang baru: +5 XP dan +5 Yuri Koin.</p><div class="latihan">${daftarLatihan}</div>
<h2>Tabel</h2><p class="sub">Ketuk huruf untuk mendengar suaranya.</p>${kanaTable(KANA[kana])}<h2>Dakuon &amp; Handakuon</h2>${kanaTable(DAKU[kana])}`;
}
const acak=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function pasangKana(){
document.querySelectorAll('[data-latih]').forEach(b=>b.onclick=()=>{
const l=latihanKana().find(x=>x.id===b.dataset.latih);
document.body.classList.add('lesson');
quiz({...l,items:acak(l.items)},0,0);
});
}
// selang-seling: lihat huruf -> pilih romaji, dengar suara -> pilih huruf
function soalKana(l,i,score,log){
const[huruf,romaji]=l.items[i],dengar=i%2===1&&bisaSuara();
// pengecoh tidak boleh berbunyi sama (mis. じ dan ぢ sama-sama "ji")
const lain=new Map(acak(latihanKana().filter(x=>x.jenis===l.jenis&&(l.dakuon?x.dakuon:!x.dakuon)).flatMap(x=>x.items)).filter(x=>x[1]!==romaji).map(x=>[x[1],x[0]]));
const opsi=acak([[romaji,huruf],...acak([...lain]).slice(0,3)]);
const tanya=dengar?'Huruf mana yang kamu dengar?':'Apa romaji huruf ini?';
view(`<p>Soal ${i+1}/${l.items.length}</p><div class="jp">${dengar?'🔊':huruf}</div><p>${tanya}</p>${dengar?`<button class="alt" data-say="${huruf}">Dengarkan lagi</button>`:''}<div class="pilihan">${opsi.map(([r,c])=>`<button class="alt" data-o="${r}">${dengar?c:r}</button>`).join('')}</div><div id="f"></div><button class="alt" id="x">✕ Keluar latihan</button>`);
if(dengar)ucap(huruf);
on('#x',home);
let sudah=false;
app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{
if(sudah)return;sudah=true;
const ok=b.dataset.o===romaji;window.sfx?.(ok);
log.push({q:huruf,ask:tanya,yours:b.textContent,right:dengar?huruf:romaji,why:`${huruf} = ${romaji}`,ok});
$('#f').innerHTML=`<div class="card"><b class="${ok?'ok':'no'}">${ok?'Benar':'Belum tepat'}</b><br>${huruf} = ${romaji}</div><button id="n">Lanjut</button>`;
if(!dengar&&bisaSuara())setTimeout(()=>ucap(huruf),500);
on('#n',()=>quiz(l,i+1,score+ok,log));
});
}
