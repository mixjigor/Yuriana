// Materi ada di folder data/<level>/<kategori>.json (contoh: data/CONTOH.json).
// Pilihan PERTAMA adalah jawaban yang benar.
window.LESSONS=[];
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
learn:m.belajar||[],items:m.soal.map(s=>[s.jp||(s.pasangan?s.pasangan[0][0]:s.kata?s.kata[0]:''),s.romaji||'',s.arti||'',s.penjelasan||'',s.tanya||'',s.pilihan,s.tipe==='pg'?'':s.tipe,s])}));
}catch(e){errors.push(f.path+': '+e.message);return[]}
}));
window.LESSONS.push(...loaded.flat());
if(errors.length)alert('Ada file materi yang salah:\n'+errors.join('\n'));
for(const src of ['app.js','fx.js','chara.js']){const s=document.createElement('script');s.src=src;s.async=false;document.body.append(s)}
})();
