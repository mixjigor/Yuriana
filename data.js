// Materi ada di folder data/<level>/<kategori>.json (contoh: data/CONTOH.json).
// Pilihan PERTAMA adalah jawaban yang benar.
window.LESSONS=[];
// Bab yang materinya SUDAH LENGKAP (baru dikasih ujian). Kalau Bab 2 sudah selesai, ubah jadi N5:[1,2]
const SELESAI={N5:[1,2,3,4,5,6]};
// ubah tulisan pendek di JSON jadi format lengkap (format panjang tetap bisa)
const pendek=s=>{
if(Array.isArray(s)){const[jp,...pilihan]=s;return{jp,pilihan,tanya:`Apa arti ${jp}?`,penjelasan:`${jp} = ${pilihan[0]}`}}
if(s.cocok)return{...s,tipe:'cocok',pasangan:s.cocok};
if(s.tulis)return{...s,tipe:'tulis',jp:s.tulis,tanya:`Tulis kanji "${s.arti}" (${s.baca})${s.contoh?', jiplak contohnya':' dari ingatan'}`,penjelasan:`${s.tulis} = ${s.arti} (${s.baca})`};
if(s.esai)return{...s,tipe:'esai',tanya:s.esai,jawaban:s.jawab,penjelasan:s.jawab.join(' / ')};
if(s.susun)return{...s,tipe:'susun',arti:s.susun,penjelasan:s.kata.join('')};
if(s.bs)return{...s,tipe:'bs',jp:s.bs};
return s};
(async()=>{
const files=[];
for(const lv of ['n5','n4','n3','n2','n1'])for(const kat of ['goi','kanji','bunpou','dokkai'])files.push({lv,kat,path:`data/${lv}/${kat}.json`});
const errors=[];
const loaded=await Promise.all(files.map(async f=>{
try{
const r=await fetch(f.path,{cache:'no-cache'});
if(r.status===404)return[];
if(!r.ok)throw new Error('gagal dibuka');
return(await r.json()).map(m=>({id:`${f.lv}-${f.kat}-${m.id}`,level:f.lv.toUpperCase(),bab:m.bab,title:m.judul,
learn:m.belajar||[],kosakata:m.kosakata||[],items:m.soal.map(pendek).map(s=>[(s.tulis?'':s.jp)||(s.pasangan?s.pasangan[0][0]:s.kata?s.kata[0]:''),s.romaji||'',s.arti||'',s.penjelasan||'',s.tanya||'',s.pilihan,s.tipe==='pg'?'':s.tipe,s])}));
}catch(e){errors.push(f.path+': '+e.message);return[]}
}));
// tambahkan planet ujian di akhir tiap bab (soal acak dari semua planet bab itu)
const mix=a=>[...a].sort(()=>Math.random()-.5);
const all=loaded.flat();
for(const level of ['N5','N4','N3','N2','N1']){
const list=all.filter(m=>m.level===level);
for(const bab of [...new Set(list.map(m=>m.bab))].sort((a,b)=>a-b)){
const semua=list.filter(m=>m.bab===bab),kanji=semua.filter(m=>m.id.includes('-kanji-')),lain=semua.filter(m=>!m.id.includes('-kanji-')),group=[];
// selang-seling: 2 planet bunpou, 1 planet tulis kanji
while(lain.length||kanji.length)group.push(...lain.splice(0,2),...kanji.splice(0,1));
// ambil bergiliran dari tiap planet supaya semua materi kebagian
const pool=()=>{const q=group.map(m=>mix(m.items)),out=[];
while(out.length<20&&q.some(a=>a.length))for(const a of mix(q))if(a.length&&out.length<20)out.push(a.pop());
return mix(out)};
window.LESSONS.push(...group);
if((SELESAI[level]||[]).includes(bab))window.LESSONS.push({id:`${level.toLowerCase()}-ujian-${bab}`,level,bab,title:`Ujian Bab ${bab}`,learn:[],items:pool(),pool});
}}
if(errors.length)alert('Ada file materi yang salah:\n'+errors.join('\n'));
for(const src of ['suara.js','misi.js','kana.js','app.js','fx.js','streak.js','social.js','tulis.js']){const s=document.createElement('script');s.src=src;s.async=false;document.body.append(s)}
})();
