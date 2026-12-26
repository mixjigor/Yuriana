const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const view=h=>{app.innerHTML=h;scrollTo(0,0)};
const on=(s,f)=>$(s).onclick=f;
const ENV=window.ENV||{};
if(!ENV.apiKey||!ENV.projectId){view('<h2>Konfigurasi belum ada</h2><p>Isi variabel Firebase di Vercel, lalu Redeploy.</p>');throw 0}
firebase.initializeApp(ENV);
const fa=firebase.auth(),db=firebase.firestore();
const userRef=()=>db.collection('users').doc(fa.currentUser.uid);
const fresh=name=>({name,xp:0,streak:0,lastDay:'',best:{},history:[]});
const day=d=>new Date(Date.now()-d*864e5).toLocaleDateString('en-CA',{timeZone:'Asia/Jakarta'});
let signingUp=false;
function auth(msg=''){
view(`<h1>Yuriana です</h1><p>Belajar bahasa Jepang, selangkah demi selangkah.</p><div class="card"><input id="nm" placeholder="Nama (untuk daftar)" maxlength="40"><input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password (min. 8)"><button id="in">Masuk</button><button id="up" class="alt">Daftar akun</button><button id="rs" class="alt">Lupa password</button><p>${esc(msg)}</p></div>`);
const val=()=>({email:$('#em').value.trim(),password:$('#pw').value});
const check=v=>/^\S+@\S+\.\S+$/.test(v.email)&&v.password.length>=8;
const run=async f=>{try{await f()}catch(e){auth(e.message)}};
on('#in',()=>{const v=val();if(!check(v))return auth('Isi email dan password minimal 8 karakter.');run(()=>fa.signInWithEmailAndPassword(v.email,v.password))});
on('#up',()=>{const v=val(),name=$('#nm').value.trim();if(!check(v)||!name)return auth('Isi nama, email, dan password minimal 8 karakter.');run(async()=>{signingUp=true;try{await fa.createUserWithEmailAndPassword(v.email,v.password);await userRef().set(fresh(name))}finally{signingUp=false}home()})});
on('#rs',()=>run(async()=>{await fa.sendPasswordResetEmail(val().email);auth('Jika email terdaftar, link reset sudah dikirim.')}));
}
async function home(){
let me;
try{const d=await userRef().get();if(d.exists)me=d.data();else{me=fresh('Pelajar');await userRef().set(me)}}
catch(e){view(`<p>Gagal memuat: ${esc(e.message)}</p><button id="re">Coba lagi</button>`);return on('#re',home)}
const best=me.best,h={data:me.history.slice(0,5)};
const passed=l=>(best[l.id]||0)/l.items.length>=.8;
const done=LESSONS.filter(passed).length,next=LESSONS.find(l=>!passed(l))||LESSONS[0];
const streak=me.lastDay>=day(1)?me.streak:0;
const title=id=>esc(LESSONS.find(l=>l.id===id)?.title||id);
const badges=[[h.data.length,'🌱 Latihan pertama'],[me.xp>=100,'⭐ 100 XP'],[streak>=3,'🔥 Streak 3 hari']].filter(b=>b[0]).map(b=>b[1]).join(', ');
view(`<h2>こんにちは, ${esc(me.name)}!</h2>
<div class="card">Level ${Math.floor(me.xp/100)+1} · ${me.xp} XP · 🔥 ${streak} hari<br>Sedang belajar: JLPT N5<progress max="${LESSONS.length}" value="${done}"></progress>${done}/${LESSONS.length} materi lulus</div>
<div class="card">Materi terakhir: ${h.data[0]?title(h.data[0].lesson):'belum ada'}<br>Rekomendasi: ${esc(next.title)}<button id="go">Lanjutkan belajar</button></div>
<h2>Materi</h2>${LESSONS.map((l,i)=>`<button class="alt" data-i="${i}">${passed(l)?'✅ ':''}${esc(l.level)}: ${esc(l.title)}</button>`).join('')}
<div class="card"><b>Pencapaian</b><br>${badges||'Selesaikan latihan pertamamu.'}<br><b>Riwayat</b>${h.data.map(r=>`<br>${title(r.lesson)}: ${r.correct}/${r.total}`).join('')}</div>
<div class="card">Nama profil<input id="nm" maxlength="40" value="${esc(me.name)}"><button id="sn" class="alt">Simpan nama</button></div>
<button id="out" class="alt">Keluar</button>`);
on('#go',()=>study(next));
app.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>study(LESSONS[b.dataset.i]));
on('#sn',async()=>{const name=$('#nm').value.trim();if(!name)return;try{await userRef().update({name});home()}catch(e){alert(e.message)}});
on('#out',async()=>{await fa.signOut()});
}
function study(l){
view(`<h2>${esc(l.title)}</h2>${l.items.map(x=>`<div class="card"><div class="jp">${x[0]}</div><b>${x[1]}</b>: ${x[2]}<br>${x[3]}</div>`).join('')}<button id="q">Mulai latihan</button><button id="b" class="alt">Kembali</button>`);
on('#q',()=>quiz(l,0,0));on('#b',home);
}
function quiz(l,i,score){
if(i===l.items.length)return save(l,score);
const x=l.items[i],type=i%2;
const opts=l.items.map(y=>y[2]).sort(()=>Math.random()-.5);
view(`<p>Soal ${i+1}/${l.items.length}</p><div class="jp">${x[0]}</div>${type?'<p>Ketik romajinya</p><input id="a" autocapitalize="off"><button id="s">Jawab</button>':'<p>Apa artinya?</p>'+opts.map(o=>`<button class="alt" data-o="${esc(o)}">${o}</button>`).join('')}<div id="f"></div>`);
let answered=false;
const answer=ok=>{if(answered)return;answered=true;$('#f').innerHTML=`<div class="card"><b class="${ok?'ok':'no'}">${ok?'Benar':'Belum tepat'}</b><br>${x[0]} (${x[1]}) = ${x[2]}<br>${x[3]}</div><button id="n">Lanjut</button>`;on('#n',()=>quiz(l,i+1,score+ok))};
if(type)on('#s',()=>{const v=$('#a').value.trim().toLowerCase();if(v)answer(v===x[1])});
else app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>answer(b.dataset.o===x[2]));
}
async function save(l,score){
view('<p>Menyimpan…</p>');
try{
const gain=await db.runTransaction(async t=>{
const ref=userRef(),me=(await t.get(ref)).data(),old=me.best[l.id]||0,g=Math.max(score-old,0)*10,today=day(0);
t.update(ref,{xp:me.xp+g,streak:me.lastDay===today?me.streak:me.lastDay===day(1)?me.streak+1:1,lastDay:today,['best.'+l.id]:Math.max(old,score),history:[{lesson:l.id,correct:score,total:l.items.length,at:Date.now()},...me.history].slice(0,20)});
return g});
view(`<h2>Skor ${score}/${l.items.length}</h2><p>+${gain} XP</p><button id="r">Ke dashboard</button>`);on('#r',home);
}catch(e){view(`<p class="no">Gagal menyimpan: ${esc(e.message)}</p><button id="r">Coba lagi</button>`);on('#r',()=>save(l,score))}
}
fa.onAuthStateChanged(u=>{if(!u)auth();else if(!signingUp)home()});
