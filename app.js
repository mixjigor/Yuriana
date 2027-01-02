const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const view=h=>{app.innerHTML=h;scrollTo(0,0)};
const on=(s,f)=>$(s).onclick=f;
const ENV=window.ENV||{};
if(!ENV.apiKey||!ENV.projectId){view('<h2>Konfigurasi belum ada</h2><p>Isi variabel Firebase di Vercel, lalu Redeploy.</p>');throw 0}
firebase.initializeApp(ENV);
const fa=firebase.auth(),db=firebase.firestore();
const userRef=()=>db.collection('users').doc(fa.currentUser.uid);
const alert=m=>{const n=document.createElement('div');n.className='toast';n.textContent=m;document.body.append(n);setTimeout(()=>n.remove(),2500)};
const PRICE=100;
// [nama, level minimal, simbol, warna gelap, warna terang]
const merah=t=>esc(t).replace(/\[([^\]]+)\]/g,'<b class="merah">$1</b>');
const adaKanji=k=>/[\u4e00-\u9fff]/.test(k.split('=')[0]);
const daftar=(judul,list)=>list.length?`<div class="daftar"><b>${judul}</b>${list.map(k=>`<span>${esc(k)}</span>`).join('')}</div>`:'';
const TIERS=[['Stone',1,'●','#4a4a52','#8d8d99'],['Bronze',50,'▰','#7a4326','#d98a55'],['Silver',150,'▰','#526079','#b9c6dc'],['Gold',250,'▰','#8a6a12','#f0c95a'],['Emerald',350,'⬢','#17704a','#55d49a'],['Diamond',450,'◆','#1d5f86','#7fd0e8'],['Master',550,'◉','#47550f','#a9c441'],['Mythic',650,'✦','#4a2590','#a77bff'],['Ascendant',750,'▲','#8a1430','#ee5a78'],['Celestial',850,'☼','#2b5590','#e0a93a'],['Eternal',1000,'⧗','#1f2a5e','#c9a45a'],['Divine',1200,'⬙','#0f5a66','#4fd8e8'],['Transcendent',1400,'❖','#7a1f86','#f08ad0'],['Cosmic',1700,'✺','#1a1a60','#8a7bff'],['Infinity',2000,'∞','#3a2a08','#ffd76a']];
const need=L=>Math.min(30+5*Math.floor((L-1)/10),350);
const xpFor=L=>{let t=0;for(let k=1;k<L;k++)t+=need(k);return t};
const lvl=xp=>{let L=1;while(xp>=need(L)){xp-=need(L);L++}return L};
const tierOf=L=>TIERS.reduce((n,t,i)=>L>=t[1]?i:n,0);
const range=i=>TIERS[i][1]+(TIERS[i+1]?' - '+(TIERS[i+1][1]-1):'+');
const pill=(i,text)=>`<span class="lvp ${i>8?'glow':''}" style="--a:${TIERS[i][3]};--b:${TIERS[i][4]}"><i>${TIERS[i][2]}</i>${text}</span>`;
const adminPill=text=>`<span class="lvp glow" style="--a:#8a1020;--b:#ff6a7a"><i>♛</i>${text}</span>`;
let adminOn=false;
const lvBadge=xp=>adminOn?adminPill('Lv '+lvl(xp)):pill(tierOf(lvl(xp)),'Lv '+lvl(xp));
// [id, nama, level minimal]
const TITLES=[['admin','Admin',0],['pengurus','Pengurus',0],['member','Member',1],['t100','Pengembara',100],['t500','Kesatria Bintang',500],['t1000','Penakluk Nebula',1000],['t1500','Penguasa Galaksi',1500],['t2000','Absolute Human',2000]];
const canUse=(me,t)=>t[0]==='admin'?isDev&&!isPengurus:t[0]==='pengurus'?isDev:lvl(me.xp)>=t[2];
const titleId=me=>{const t=TITLES.find(x=>x[0]===me.title);return t&&canUse(me,t)?t[0]:isPengurus?'pengurus':isDev?'admin':'member'};
const gelarTag=id=>`<span class="gw ${id}"><span class="gelar">${TITLES.find(t=>t[0]===id)[1].toUpperCase()}</span></span>`;
const badge=me=>gelarTag(titleId(me));
let bag='inv',kana='hira';
// baris gojuon: romaji dipisah spasi, '-' = kotak kosong
const KANA_R=['a i u e o','ka ki ku ke ko','sa shi su se so','ta chi tsu te to','na ni nu ne no','ha hi fu he ho','ma mi mu me mo','ya - yu - yo','ra ri ru re ro','wa - - - wo','n - - - -'];
const KANA={hira:['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や-ゆ-よ','らりるれろ','わ---を','ん----'],kata:['アイウエオ','カキクケコ','サシスセソ','タチツテト','ナニヌネノ','ハヒフヘホ','マミムメモ','ヤ-ユ-ヨ','ラリルレロ','ワ---ヲ','ン----']};
// dakuon (゛) dan handakuon (゜)
const DAKU_R=['ga gi gu ge go','za ji zu ze zo','da ji zu de do','ba bi bu be bo','pa pi pu pe po'];
const DAKU={hira:['がぎぐげご','ざじずぜぞ','だぢづでど','ばびぶべぼ','ぱぴぷぺぽ'],kata:['ガギグゲゴ','ザジズゼゾ','ダヂヅデド','バビブベボ','パピプペポ']};
// huruf -> romaji
const ROMAJI={};
[[KANA,KANA_R],[DAKU,DAKU_R]].forEach(([set,rom])=>Object.values(set).forEach(rows=>rows.forEach((row,i)=>{const r=rom[i].split(' ');[...row].forEach((c,j)=>{if(c!=='-')ROMAJI[c]=r[j]})})));
const kanaTable=rows=>`<table class="kana">${rows.map(row=>`<tr>${[...row].map(c=>c==='-'?'<td class="empty"></td>':`<td><button data-say="${c}" aria-label="Dengarkan ${ROMAJI[c]}"><b lang="ja">${c}</b><small>${ROMAJI[c]}</small></button></td>`).join('')}</tr>`).join('')}</table>`;
const EMOJI=/[\p{So}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu;
const adaEmoji=s=>s.search(EMOJI)>=0;
const ITEMS=[
{id:'frame-yinyang',name:'Yin Yang',price:120000,info:'Bingkai foto profil',img:'img/frame/frame-yinyang.png'},
{id:'frame-casino',name:'Casino',price:5000,info:'Bingkai foto profil',img:'img/frame/frame-casino.png'},
{id:'frame-naga',name:'Naga',price:8000,info:'Bingkai foto profil',img:'img/frame/frame-naga.png'},
{id:'frame-emas',name:'Emas',price:150,info:'Bingkai foto profil'},
{id:'frame-sakura',name:'Sakura',price:200,info:'Bingkai foto profil'},
{id:'frame-aurora',name:'Aurora',price:250,info:'Bingkai foto profil'},
{id:'planet',name:'Planet Mini',price:120,info:'Koleksi'},
{id:'komet',name:'Kristal Komet',price:300,info:'Koleksi langka'}];
const owned=(me,id)=>isDev||(me.items||[]).includes(id); // admin punya semua
const art=t=>t.limited?`<i class="art lim">${lihat(t)}</i>`:t.img?`<img class="art pic" src="${t.img}" alt="">`:`<i class="art ${t.id}"></i>`;
const fresh=name=>({name,coins:0,cards:0,xp:0,streak:0,lastDay:'',best:{},history:[]});
const day=d=>new Date(Date.now()-d*864e5).toLocaleDateString('en-CA',{timeZone:'Asia/Jakarta'});
let signingUp=false;
function auth(msg=''){
document.body.classList.remove('lesson');
view(`<h1>Yuriana です</h1><p>Belajar bahasa Jepang, selangkah demi selangkah.</p><div class="card"><input id="nm" placeholder="Nama (untuk daftar)" maxlength="40"><small>⚠️ Nickname tidak boleh pakai emoji.</small><input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password (min. 8)"><button id="in">Masuk</button><button id="up" class="alt">Daftar akun</button><button id="rs" class="alt">Lupa password</button><p>${esc(msg)}</p></div>`);
const val=()=>({email:$('#em').value.trim(),password:$('#pw').value});
const check=v=>/^\S+@\S+\.\S+$/.test(v.email)&&v.password.length>=8;
const run=async f=>{try{await f()}catch(e){auth(e.message)}};
on('#in',()=>{const v=val();if(!check(v))return auth('Isi email dan password minimal 8 karakter.');run(()=>fa.signInWithEmailAndPassword(v.email,v.password))});
on('#up',()=>{const v=val(),name=$('#nm').value.trim();if(!check(v)||!name)return auth('Isi nama, email, dan password minimal 8 karakter.');if(adaEmoji(name))return auth('Nickname tidak boleh pakai emoji.');run(async()=>{signingUp=true;try{await fa.createUserWithEmailAndPassword(v.email,v.password);await fa.currentUser.updateProfile({displayName:name});await fa.currentUser.sendEmailVerification()}finally{signingUp=false}verify()})});
on('#rs',()=>run(async()=>{await fa.sendPasswordResetEmail(val().email);auth('Jika email terdaftar, link reset sudah dikirim.')}));
}
let tab='home',level=null,bab=null,isDev=false,isPengurus=false,board=null,synced='';
// salinan data publik pemain untuk leaderboard
function syncBoard(me){
const d={name:me.name,xp:me.xp,photo:me.photo||'',equip:me.equip||'',title:me.title||'',pajang:me.pajang||[]},rec=me.history,c=rec.reduce((n,r)=>n+r.correct,0),t=rec.reduce((n,r)=>n+r.total,0),full={...d,coins:me.coins||0,streak:me.streak||0,lastDay:me.lastDay||'',done:LESSONS.filter(l=>(me.best[l.id]||0)/l.items.length>=.8).length,acc:t?Math.round(c/t*100):-1},key=fa.currentUser.uid+JSON.stringify(full);
if(key===synced)return;synced=key;
const ref=db.collection('board').doc(fa.currentUser.uid);
// kalau rules baru belum di-Publish, tetap simpan data dasar supaya leaderboard jalan
ref.set(full).catch(()=>ref.set(d)).catch(()=>{synced=''});
}
async function openBoard(me){
tab='top';board=null;render(me);
try{board=(await db.collection('board').orderBy('xp','desc').limit(20).get()).docs.map(x=>({id:x.id,...x.data()}))}catch(e){board=e.message}
if(tab==='top')render(me);
}
function boardPage(){
const list=Array.isArray(board)?board:[],uid=fa.currentUser.uid;
const gelar=p=>{const t=TITLES.find(x=>x[0]===p.title);return gelarTag(t&&lvl(p.xp)>=t[2]?t[0]:'member')};
const spot=i=>{const p=list[i];return`<div class="spot s${i+1}">${p?`<div class="who" data-uid="${esc(p.id)}"><i class="crown">👑</i>${i?avatar(p,'ava'):`<div class="throne">${avatar(p,'ava')}</div>`}<strong>${esc(p.name)}</strong>${gelar(p)}<em>Lv ${lvl(p.xp)}</em></div>`:'<div class="who">Kosong</div>'}<div class="step">${i+1}</div></div>`};
const row=(p,n,c)=>`<div class="rank ${c}" data-uid="${esc(p.id)}"><b>${n}</b>${avatar(p,'ava')}<span><strong>${esc(p.name)}</strong>${gelar(p)}</span><em>Lv ${lvl(p.xp)}</em></div>`;
return`<div class="lb"><div class="beams"><i></i><i></i><i></i></div><button class="back" data-tab="home">‹ Kembali</button><h1>Leaderboard</h1>${board===null?'<p>Memuat…</p>':typeof board==='string'?`<p>Gagal memuat: ${esc(board)}</p>`:`<div class="podium">${spot(1)}${spot(0)}${spot(2)}</div>${list.slice(3).map((p,i)=>row(p,i+4,p.id===uid?'you':'')).join('')}`}</div>`;
}
function verify(msg=''){
document.body.classList.remove('lesson');
view(`<h1>Verifikasi email</h1><div class="card"><p>Buka link verifikasi yang dikirim ke <b>${esc(fa.currentUser.email)}</b>. Cek juga folder Spam.</p><button id="ok">Sudah saya verifikasi</button><button id="again" class="alt">Kirim email verifikasi</button><button id="no" class="alt">Keluar / ganti email</button><p>${esc(msg)}</p></div>`);
on('#ok',async()=>{try{await fa.currentUser.reload();if(!fa.currentUser.emailVerified)return verify('Email belum terverifikasi.');await fa.currentUser.getIdToken(true);home()}catch(e){verify(e.message)}});
on('#again',async()=>{try{await fa.currentUser.sendEmailVerification();verify('Email verifikasi dikirim.')}catch(e){verify(e.message)}});
on('#no',()=>fa.signOut());
}
async function home(){
view('<div class="dots" role="status" aria-label="Memuat"><i></i><i></i><i></i></div>');
let me;
try{const d=await userRef().get();if(d.exists)me=d.data();else{me=fresh((fa.currentUser.displayName||'').replace(EMOJI,'').trim().slice(0,40)||'Pelajar');await userRef().set(me)}}
catch(e){view(`<p>Gagal memuat: ${esc(e.message)}</p><button id="re">Coba lagi</button>`);return on('#re',home)}
try{const a=await db.collection('admins').doc(fa.currentUser.uid).get();isDev=a.exists;isPengurus=a.exists&&a.data().peran==='pengurus'}catch(e){isDev=isPengurus=false}
// simpan gelar yang sedang tampil supaya ikut muncul di leaderboard; lepas gelar khusus dari akun biasa
const gelarKini=isDev?titleId(me):['admin','pengurus'].includes(me.title)?'':me.title||'';
if(gelarKini!==(me.title||'')){try{await userRef().update({title:gelarKini});me.title=gelarKini}catch(e){alert('Gagal menyimpan gelar: '+e.message)}}
render(me);
}
function avatar(me,cls){
const f=[...ITEMS,...LIMITED].find(t=>t.id===me.equip);
if(f&&f.img)return`<span class="avw${f.limited?' lim':''}" style="--foto:${f.foto||.92}">${face(me,cls)}<img class="fr" src="${f.img}" style="${f.pas||''}" alt=""></span>`;
return face(me,f?cls+' '+f.id:cls);
}
function face(me,cls){
return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(me.photo||'')?`<img class="${cls}" src="${me.photo}" alt="Foto profil">`:`<span class="${cls}">${esc(me.name.charAt(0).toUpperCase())}</span>`;
}
async function setPhoto(file){
if(!file)return;
try{
const img=await createImageBitmap(file),n=Math.min(img.width,img.height),c=document.createElement('canvas');
c.width=c.height=192;
c.getContext('2d').drawImage(img,(img.width-n)/2,(img.height-n)/2,n,n,0,0,192,192);
await userRef().update({photo:c.toDataURL('image/jpeg',.8)});home();
}catch(e){alert('Gagal menyimpan foto: '+e.message)}
}
function render(me){
adminOn=isDev;
const passed=l=>(me.best[l.id]||0)/l.items.length>=.8;
const locked=l=>{if(isDev)return false;const g=LESSONS.filter(x=>x.level===l.level);return !passed(l)&&g.slice(0,g.indexOf(l)).some(x=>!passed(x))};
const main=LESSONS.filter(l=>l.level!=='Kerja'),job=LESSONS.filter(l=>l.level==='Kerja');
const done=LESSONS.filter(passed).length,next=LESSONS.find(l=>!passed(l)&&!locked(l))||LESSONS[0];
const streak=me.lastDay>=day(1)?me.streak:0;
const title=id=>esc([...LESSONS,...latihanKana()].find(l=>l.id===id)?.title||id);
const rows=list=>list.length?list.map(l=>`<button class="row" data-id="${l.id}"><span>${esc(l.title)}<small>${l.items.length} soal</small></span><b>${passed(l)?'✓':locked(l)?'Terkunci':'›'}</b></button>`).join(''):'<div class="card">Materi level ini sedang disiapkan.</div>';
const pages={
home:()=>{const cur=main.find(l=>l.level===level&&!passed(l));
const stat=(v,t)=>`<div><b>${v}</b><small>${t}</small></div>`;
const group=level?main.filter(l=>l.level===level):[];
const babOf=l=>l.bab||Math.floor(group.indexOf(l)/3)+1;
const babs=[...new Set(group.map(babOf))].sort((x,y)=>x-y);
const inBab=group.filter(l=>babOf(l)===bab);
const banner=(small,text)=>`<div class="banner ${level?'':'has-lb'}"><div class="say"><small>${small}</small><h2>${esc(text)}</h2></div>${level?'':'<img class="kit" src="img/kitsune/kitsune-utuh.png" alt="Kitsune lili"><button class="lbtn"><span class="mini"><i>2</i><i>1</i><i>3</i></span><small>Leaderboard</small></button>'}</div>`;
const row=(attr,name,info,mark)=>`<button class="row" ${attr}><span>${name}<small>${info}</small></span><b>${mark}</b></button>`;
let body;
if(!level)body=banner('Pilih level','Mau belajar apa?')+`<div class="path list">${['N5','N4','N3','N2','N1'].map(n=>{const g=main.filter(l=>l.level===n);return row(`data-lv="${n}"`,'JLPT '+n,g.length?g.filter(passed).length+'/'+g.length+' materi lulus':'Materi sedang disiapkan','›')}).join('')}</div>`;
else if(!bab)body=`<button class="alt back" data-lv="">‹ Semua level</button>`+banner('JLPT '+level,group.length?'Pilih bab':'Materi sedang disiapkan')+`<div class="path list">${babs.map(n=>{const g=group.filter(l=>babOf(l)===n),open=g.some(l=>!locked(l));return row(`data-bab="${n}"`,'Bab '+n,g.filter(passed).length+'/'+g.length+' planet lulus',g.every(passed)?'✓':open?'›':'Terkunci')}).join('')}</div>`;
else body=`<button class="alt back" data-bab="">‹ Daftar bab</button>`+banner('JLPT '+level+' · Bab '+bab,(inBab.find(l=>!passed(l))||{title:'Bab selesai!'}).title)+`<div class="path">${inBab.map((l,i)=>`<button class="node c${i%4} ${passed(l)?'done':''} ${l===cur?'now':''} ${locked(l)?'locked':''}" style="--x:${[0,70,0,-70][i%4]}px" data-id="${l.id}">${l===cur?'<em>Mulai</em>':''}<span>${esc(((l.title+' '+(l.learn||[]).join(' ')).match(/[\u3041-\u30ff\u4e00-\u9fff]/)||['★'])[0])}</span><small>${passed(l)?'✓ ':''}${esc(l.title)}</small></button>`).join('')}</div>`;
const L=lvl(me.xp),have=me.xp-xpFor(L),max=xpFor(L+1)-xpFor(L);
const top=level?'':`<div class="hud"><button class="pp" data-tab="me">${avatar(me,'ava')}<span><b class="nick">${esc(me.name)}</b><span class="tags">${badge(me)}${lvBadge(me.xp)}</span></span></button><div class="exp"><small>EXP</small><progress max="${max}" value="${have}"></progress><small>${have} / ${max}</small></div></div>
<div class="quick"><div class="${me.lastDay===day(0)?'':'mati'}"><i>🔥</i><b>${streak}</b><small>streak</small></div><div><i>🪙</i><b>${me.coins||0}</b><small>koin</small></div><button data-tab="misi"><i>📜</i><b>Misi</b></button><button data-tab="job"><i>💼</i><b>Kerja</b></button></div>`;
return`<div class="map ${level?'full':''}">${top}
${body}${level?'':'<button class="cog" aria-label="Menu"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M10 2h4l.5 3 2 1.2 2.9-1.1 2 3.5-2.4 1.9v2.9l2.4 1.9-2 3.5-2.9-1.1-2 1.2-.5 3h-4l-.5-3-2-1.2-2.9 1.1-2-3.5L5 13.4v-2.9L2.6 8.6l2-3.5 2.9 1.1 2-1.2zM12 9a3 3 0 100 6 3 3 0 000-6z"/></svg></button><div class="drop" hidden><button class="fbtn">👥 Teman</button></div>'}</div>`},
top:boardPage,
misi:()=>papanMisi(me),
shop:()=>`<h1>Toko</h1><div class="card">Saldo: <b>${me.coins||0} Yuri Koin</b><br><small>Dapat 5 koin tiap jawaban benar yang baru.</small></div><div class="card"><h2>Rename Card</h2><p>Ganti nickname satu kali. Kamu punya ${me.cards||0}.</p><button id="buy" ${(me.coins||0)<PRICE?'disabled':''}>Beli, ${PRICE} Yuri Koin</button></div>${ITEMS.map(t=>{const has=owned(me,t.id);return`<div class="card good">${art(t)}<div><b>${t.name}</b><small>${t.info}</small><button data-buy="${t.id}" ${has||(me.coins||0)<t.price?'disabled':''}>${has?'Sudah punya':t.price+' Yuri Koin'}</button></div></div>`}).join('')}`,
bag:()=>{const mine=barangPunya(me),all=[{id:'rename',name:'Rename Card'},...ITEMS,...LIMITED],got=t=>t.id==='rename'?me.cards>0:mine.some(x=>x.id===t.id);
return`<h1>Tas</h1><div class="chips">${[['inv','Inventory'],['index','Index']].map(x=>`<button data-bag="${x[0]}" class="${bag===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>`+(bag==='inv'?
(mine.length||me.cards>0?`<div class="book inv">${(me.cards>0?[{id:'rename',name:'Rename Card x'+me.cards}]:[]).concat(mine).map(t=>`<button class="tile ${me.equip===t.id?'used':''}" data-item="${t.id}">${art(t)}<small>${t.name}</small>${labelLimited(t)}</button>`).join('')}</div>`:'<div class="card">Belum ada barang. Beli di Toko.</div>')
:`<p class="sub">Terkumpul ${all.filter(got).length}/${all.length}</p><div class="book">${all.map(t=>`<div class="card ${got(t)?'':'none'}">${art(t)}<small>${got(t)?t.name:'???'}</small>${labelLimited(t)}</div>`).join('')}</div>`)},
kana:()=>halamanKana(me),
job:()=>`<h1>Kerja di Jepang</h1><p class="sub">Ungkapan untuk bekerja di restoran</p>${rows(job)}`,
set:()=>`<button class="alt back" data-tab="me">‹ Profil</button><h1>Pengaturan</h1><div class="card"><small>Nickname</small><h2>${esc(me.name)}</h2>${me.cards>0?`<input id="nm" maxlength="40" placeholder="Nickname baru">${isDev?'':'<small>⚠️ Nickname tidak boleh pakai emoji.</small>'}<button id="sn">Pakai Rename Card (${me.cards})</button>`:`<small>Butuh Rename Card dari Toko untuk mengganti.</small>`}</div><div class="card"><h2>Gelar</h2><p>Dipakai: ${badge(me)}</p><button class="alt" id="gl">Lihat semua gelar</button></div><button id="out" class="alt">Keluar</button>`,
me:()=>`<div class="head"><h1>Profil</h1><button class="gear" data-tab="set" aria-label="Pengaturan"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg></button></div>${etalase(me.pajang,true)}<div class="center">${badge(me)}<br>${lvBadge(me.xp)}<progress max="${xpFor(lvl(me.xp)+1)-xpFor(lvl(me.xp))}" value="${me.xp-xpFor(lvl(me.xp))}"></progress><small>${xpFor(lvl(me.xp)+1)-me.xp} XP lagi ke Lv ${lvl(me.xp)+1}</small><button class="alt" id="tiers">Lihat semua tingkat</button></div><div class="center">${avatar(me,'ava lg')}<label class="pick">Ganti foto<input id="ph" type="file" accept="image/*" hidden></label></div>${isDev?'<div class="card dev"><b>Developer</b><br><small>Akun ini terdaftar sebagai developer.</small></div>':''}<div class="card"><small>ID akun (UID)</small><p class="uid">${esc(fa.currentUser.uid)}</p></div><div class="card"><h2>Status Pemain</h2>${(()=>{const lv=lvl(me.xp),c=me.history.reduce((n,r)=>n+r.correct,0),t=me.history.reduce((n,r)=>n+r.total,0);return[['Pangkat',TIERS[tierOf(lv)][0]],['Level',lv],['Total XP',me.xp],['Yuri Koin',me.coins||0],['Streak',streak+' hari'],['Materi lulus',done+'/'+LESSONS.length],['Akurasi 20 latihan terakhir',t?Math.round(c/t*100)+'%':'belum ada']].map(x=>`<p class="stat"><span>${x[0]}</span><b>${x[1]}</b></p>`).join('')})()}</div>

<div class="card"><h2>Pencapaian</h2>${[[me.history.length,'Latihan pertama'],[me.xp>=100,'100 XP'],[streak>=3,'Streak 3 hari']].map(x=>`<p class="${x[0]?'':'dim'}">${x[0]?'🏅':'🔒'} ${x[1]}</p>`).join('')}</div>
<div class="card"><h2>Riwayat latihan</h2>${me.history.slice(0,10).map(r=>`<p>${title(r.lesson)}: ${r.correct}/${r.total}</p>`).join('')||'<p>Belum ada latihan.</p>'}</div>`};
document.body.classList.remove('lesson');
const icon=d=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
view(pages[tab]()+(tab==='set'||tab==='top'||tab==='misi'||(tab==='home'&&level)?'':`<nav>${[['home','M12 6a6 6 0 100 12 6 6 0 000-12zM3 16c-2-3 16-11 18-8','Peta'],['kana','M4 4h16v16H4zM4 10h16M4 15h16M10 4v16','Kana'],['shop','M4 9h16l-1 11H5zM9 9a3 3 0 016 0','Toko'],['bag','M5 8h14v12H5zM8 8a4 4 0 018 0M8 13h8','Tas'],['me','M12 4a4 4 0 100 8 4 4 0 000-8zM4 20c1-6 15-6 16 0','Profil']].map(t=>`<button data-tab="${t[0]}" class="${t[0]===tab?'on':''}">${icon(t[1])}<small>${t[2]}</small></button>`).join('')}</nav>`));
const each=(q,f)=>app.querySelectorAll(q).forEach(x=>x.onclick=()=>f(x.dataset));
each('[data-tab]',d=>{tab=d.tab;render(me)});
each('.lbtn',()=>openBoard(me));
each('.cog',()=>{const d=$('.drop');d.hidden=!d.hidden});
syncBoard(me);
if(tab==='kana'){on('#tl',()=>bukaTulis());pasangKana()}
if(tab==='misi')pasangMisi(me);
if(tab==='me')pasangEtalase(me);
each('[data-lv]',d=>{level=d.lv||null;bab=null;render(me)});
each('[data-bab]',d=>{bab=Number(d.bab)||null;render(me)});
each('[data-id]',d=>{const l=LESSONS.find(x=>x.id===d.id);locked(l)?alert('Selesaikan materi sebelumnya dulu (minimal 80% benar).'):study(l)});
if(tab==='shop')on('#buy',async()=>{$('#buy').disabled=true;try{await db.runTransaction(async t=>{const d=(await t.get(userRef())).data();if((d.coins||0)<PRICE)throw new Error('Koin belum cukup');t.update(userRef(),{coins:d.coins-PRICE,cards:(d.cards||0)+1})});home()}catch(e){alert(e.message);home()}});
each('[data-kana]',d=>{kana=d.kana;render(me)});
each('[data-bag]',d=>{bag=d.bag;render(me)});
each('[data-item]',d=>{
const t=[...ITEMS,...LIMITED].find(x=>x.id===d.item)||{id:'rename',name:'Rename Card',info:'Dipakai di halaman Profil.'},frame=t.id.startsWith('frame')||!!t.bingkai,used=me.equip===t.id;
const m=document.createElement('div');m.className='modal';
m.innerHTML=`<div>${art(t)}<h2>${t.name}</h2>${labelLimited(t)}<p>${t.info}</p>${frame?`<p>${used?'Lepas':'Pakai'} bingkai ini?</p><button class="yes">OK</button>`:''}<button class="alt no2">${frame?'Batal':'Tutup'}</button></div>`;
app.append(m);
m.querySelector('.no2').onclick=()=>m.remove();
if(frame)m.querySelector('.yes').onclick=async()=>{try{await userRef().update({equip:used?'':t.id});home()}catch(e){alert(e.message)}};
});
each('[data-buy]',async d=>{const item=ITEMS.find(t=>t.id===d.buy);try{await db.runTransaction(async t=>{const u=(await t.get(userRef())).data();if(owned(u,item.id))throw new Error('Sudah punya');if((u.coins||0)<item.price)throw new Error('Koin belum cukup');t.update(userRef(),{coins:u.coins-item.price,items:[...(u.items||[]),item.id]})});home()}catch(e){alert(e.message)}});
const showTiers=()=>{
const L=lvl(me.xp),now=tierOf(L),m=document.createElement('div');m.className='modal';
m.innerHTML=`<div class="scroll"><h2>Lencana Level</h2>${TIERS.map((t,i)=>`<div class="tier ${i===now?'used':''}"><span><b>${t[0]}</b><br>${pill(i,'Lv '+range(i))}</span><small>${i<now?'✓ Tercapai':i===now?'Sekarang':t[1]-L+' level lagi'}</small></div>`).join('')}<div class="tier"><span><b>Admin</b><br><span class="lvp glow" style="--a:#8a1020;--b:#ff6a7a"><i>♛</i>Lv ?</span></span><small>Khusus Admin</small></div><button class="alt no2">Tutup</button></div>`;
app.append(m);m.querySelector('.no2').onclick=()=>m.remove();
};
app.querySelectorAll('.lvp').forEach(x=>x.onclick=e=>{e.stopPropagation();showTiers()});
if(tab==='me')on('#tiers',showTiers);
if(tab==='me')$('#ph').onchange=e=>setPhoto(e.target.files[0]);
if(tab==='set'){
if(me.cards>0)on('#sn',async()=>{const name=$('#nm').value.trim();if(!name||name===me.name)return alert('Isi nickname baru yang berbeda.');if(!isDev&&adaEmoji(name))return alert('Nickname tidak boleh pakai emoji.');try{await userRef().update({name,cards:me.cards-1});home()}catch(e){alert(e.message)}});
on('#gl',()=>{
const used=titleId(me),m=document.createElement('div');m.className='modal';
m.innerHTML=`<div class="scroll"><h2>Gelar</h2><div class="titles">${TITLES.filter(t=>!['admin','pengurus'].includes(t[0])||canUse(me,t)).map(t=>{const ok=canUse(me,t);return`<button class="tile ${t[0]===used?'used':''} ${ok?'':'lock'}" data-g="${t[0]}" ${ok?'':'disabled'}>${gelarTag(t[0])}<small>${t[0]===used?'Dipakai':ok?'Pakai':t[0]==='pengurus'?'Khusus Pengurus':'Terbuka di Lv '+t[2]}</small></button>`}).join('')}</div><button class="alt no2">Tutup</button></div>`;
app.append(m);
m.querySelector('.no2').onclick=()=>m.remove();
m.querySelectorAll('[data-g]').forEach(b=>b.onclick=async()=>{try{await userRef().update({title:b.dataset.g});home()}catch(e){alert(e.message)}});
});
on('#out',()=>{tab='home';fa.signOut()});
}
}
function study(l){
document.body.classList.add('lesson');
const items=l.pool?l.pool():[...l.items];
for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}
const go=()=>quiz({...l,items},0,0);
if(!l.learn||!l.learn.length)return go();
view(`<h1>Pelajari dulu</h1><h2>${esc(l.title)}</h2><div class="paper">${l.learn.map(([t,c,a])=>`<p>${merah(t)}</p><p class="contoh"><b>Contoh</b><br>${merah(c)}<br><i>${esc(a)}</i></p>`).join('')}${daftar('Kosakata',l.kosakata.filter(k=>!adaKanji(k)))}${daftar('Kanji',l.kosakata.filter(adaKanji))}</div><button id="go">Mulai ${items.length} soal</button><button class="alt" id="x">✕ Keluar latihan</button>`);
on('#go',go);on('#x',home);
}
// cocokkan, esai, susun kalimat, benar/salah
function special(l,i,score,log){
const x=l.items[i],s=x[7],t=x[6],mix=a=>[...a].sort(()=>Math.random()-.5),norm=v=>v.toLowerCase().replace(/[\s.,!?。、]/g,'');
let html='',ask=s.tanya,q=s.jp||'';
if(t==='tulis'){q=s.arti;html='<canvas class="kanvas" width="300" height="300"></canvas><button class="alt" id="h">Hapus</button><button id="s">Jawab</button>';}
else if(t==='cocok'){ask=ask||'Cocokkan Jepang dan Indonesia';q=s.pasangan.map(p=>p[0]).join('、');const R=mix(s.pasangan.map((p,n)=>n));
html=`<div class="match"><div>${s.pasangan.map((p,n)=>`<button class="alt" data-l="${n}">${esc(p[0])}</button>`).join('')}</div><div>${R.map(n=>`<button class="alt" data-r="${n}">${esc(s.pasangan[n][1])}</button>`).join('')}</div></div>`;}
else if(t==='susun'){ask=ask||'Buat kalimat: '+s.arti;q=s.arti;html=`<div class="made card"></div><div class="words">${mix(s.kata.map((w,n)=>[w,n])).map(([w,n])=>`<button class="alt" data-w="${n}">${esc(w)}</button>`).join('')}</div><button class="alt" id="r">Ulangi</button><button id="s">Jawab</button>`;}
else if(t==='bs'){ask=ask||'Kalimat ini benar atau salah?';html='<button class="alt" data-b="1">Benar</button><button class="alt" data-b="0">Salah</button>';}
else{ask=ask||'Jawab dengan mengetik';html='<textarea id="a" rows="3" autocapitalize="off" placeholder="Jawab pakai huruf Jepang atau romaji"></textarea><button id="s">Jawab</button>';}
view(`<p>Soal ${i+1}/${l.items.length}</p>${t==='cocok'||t==='susun'||t==='tulis'||!q?'':`<div class="jp long">${kosong(esc(q))}</div>`}<p${t==='cocok'||t==='susun'||t==='tulis'||!q?' class="soal"':' class="petunjuk"'}>${petunjuk(esc(ask))}</p>${html}<div id="f"></div><button class="alt" id="x">✕ Keluar latihan</button>`);
on('#x',home);
const all=v=>[...document.querySelectorAll(v)];let done=false,made=[],sel=null;const pair={};
const finish=(ok,yours,right,head)=>{if(done)return;done=true;window.sfx?.(ok);
log.push({q,ask,yours,right,why:s.penjelasan||'',ok});
$('#f').innerHTML=`<div class="card"><b class="${ok?'ok':'no'}">${head||(ok?'Benar':'Belum tepat')}</b><br>${head?'Yang perlu diingat':'Jawaban'}: ${esc(right)}<br>${esc(s.penjelasan||'')}</div><button id="n">Lanjut</button>`;
on('#n',()=>quiz(l,i+1,score+ok,log))};
const pt=t==='tulis'?papanTulis($('.kanvas'),s.tulis,!!s.contoh):null;
all('#h').forEach(b=>b.onclick=()=>{if(!done)pt.hapus()});
all('[data-w]').forEach(b=>b.onclick=()=>{if(done)return;made.push(s.kata[b.dataset.w]);b.disabled=true;$('.made').textContent=made.join(' ')});
all('#r').forEach(b=>b.onclick=()=>{if(done)return;made=[];all('[data-w]').forEach(w=>w.disabled=false);$('.made').textContent=''});
let left=t==='cocok'?s.pasangan.length:0;const wrong=[];
all('[data-l]').forEach(b=>b.onclick=()=>{if(done)return;sel=b;all('[data-l]').forEach(o=>o.classList.toggle('pick',o===b))});
all('[data-r]').forEach(b=>b.onclick=()=>{if(done||!sel)return;const a=sel,P=s.pasangan,l=P[a.dataset.l],r=P[b.dataset.r];sel=null;a.classList.remove('pick');
if(l[1]!==r[1]){wrong.push(l[0]+' = '+l[1]);[a,b].forEach(o=>{o.classList.add('miss');setTimeout(()=>o.classList.remove('miss'),500)});return}
[a,b].forEach(o=>{o.disabled=true;o.classList.add('gone')});
if(!--left)finish(!wrong.length,wrong.length?'Salah '+wrong.length+' kali':'Semua tepat',wrong.length?[...new Set(wrong)].join(', '):'semua pasangan tepat',wrong.length?'Salah '+wrong.length+' kali, sisanya benar':'')});
all('[data-b]').forEach(b=>b.onclick=()=>{const say=b.dataset.b==='1';finish(say===s.benar,say?'Benar':'Salah',s.benar?'Benar':'Salah')});
all('#s').forEach(b=>b.onclick=()=>{
if(pt){if(!pt.ada())return;const n=pt.nilai();pt.kunci();finish(n>=(s.contoh?60:50),'Tulisan (nilai '+n+')',s.tulis)}
else if(t==='susun'){if(made.length<s.kata.length)return;finish(made.join('')===s.kata.join(''),made.join(' '),s.kata.join(' '))}
else{const v=$('#a').value.trim();if(v)finish(s.jawaban.some(j=>norm(j)===norm(v)),v,s.jawaban[0])}});
}
const kosong=h=>h.replace(/＿+/g,'<span class="isi" aria-label="kosong">？</span>');
const petunjuk=h=>h.replace(/\s*Artinya:\s*(.+)$/,'<b>$1</b>');
function quiz(l,i,score,log=[]){
if(i===l.items.length)return save(l,score,log);
if(l.items[i][6]==='kana')return soalKana(l,i,score,log);
if(l.items[i][6])return special(l,i,score,log);
const x=l.items[i],blank=x[0].includes('＿');
const choices=x[5]||(blank?(x[1]==='wa'?['は (wa)','が (ga)']:['が (ga)','は (wa)']):null);
const type=!choices&&i%2;
const right=choices?choices[0]:x[2];
const opts=[...(choices||l.items.map(y=>y[2]))].sort(()=>Math.random()-.5);
const ask=x[4]||(type?'Ketik romajinya (cara bacanya)':blank?'Partikel apa yang tepat?':'Apa artinya?');
view(`<p>Soal ${i+1}/${l.items.length}</p><div class="jp ${x[0].length>15?'long':''}">${kosong(x[0])}</div><p class="petunjuk">${petunjuk(ask)}</p>${type?'<input id="a" autocapitalize="off"><button id="s">Jawab</button>':opts.map(o=>`<button class="alt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}<div id="f"></div><button class="alt" id="x">✕ Keluar latihan</button>`);
on('#x',home);
let answered=false;
const answer=(ok,yours)=>{if(answered)return;answered=true;window.sfx?.(ok);
log.push({q:x[0],ask,yours,right:type?x[1]:right,why:x[3],ok});
$('#f').innerHTML=`<div class="card"><b class="${ok?'ok':'no'}">${ok?'Benar':'Belum tepat'}</b><br>Jawaban: ${esc(type?x[1]:right)}<br>${x[3]}</div><button id="n">Lanjut</button>`;
on('#n',()=>quiz(l,i+1,score+ok,log))};
if(type)on('#s',()=>{const v=$('#a').value.trim().toLowerCase();if(v)answer(v===x[1],v)});
else app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>answer(b.dataset.o===right,b.dataset.o));
}
async function save(l,score,log){
view('<p>Menyimpan…</p>');
try{
let naik=null,beres=[];
const gain=await db.runTransaction(async t=>{
const ref=userRef(),me=(await t.get(ref)).data(),old=me.best[l.id]||0,g=Math.max(score-old,0)*5,today=day(0);
const mm=majuMisi(me,score,l.items.length);beres=mm.beres;
const baru=me.lastDay===today?me.streak:me.lastDay===day(1)?me.streak+1:1;
naik=me.lastDay===today?null:{lama:me.lastDay===day(1)?me.streak:0,baru};
t.update(ref,{coins:(me.coins||0)+g+mm.bonus,misi:mm.misi,xp:me.xp+g,streak:baru,lastDay:today,['best.'+l.id]:Math.max(old,score),history:[{lesson:l.id,correct:score,total:l.items.length,at:Date.now()},...me.history].slice(0,20)});
return g});
view(`<h2>Skor ${score}/${l.items.length}</h2><p>+${gain} XP, +${gain} Yuri Koin</p>${beres.map(x=>`<div class="card"><b class="ok">📜 Misi selesai: ${x.judul}</b><br>+${x.koin} Yuri Koin</div>`).join('')}<h2>Rangkuman</h2>${log.map((r,n)=>`<div class="card"><b class="${r.ok?'ok':'no'}">${n+1}. ${r.ok?'Benar':'Salah'}</b><br><b>${r.q}</b><br>${r.ask}<br>Jawabanmu: ${esc(r.yours)}${r.ok?'':'<br>Yang benar: '+esc(r.right)}<br><i>${r.why}</i></div>`).join('')}<button id="r">Selesai</button>`);on('#r',home);
if(naik)window.showStreak?.(naik.lama,naik.baru,()=>scrollTo(0,0));
}catch(e){view(`<p class="no">Gagal menyimpan: ${esc(e.message)}</p><button id="r">Coba lagi</button><button class="alt" id="x">Kembali</button>`);on('#r',()=>save(l,score,log));on('#x',home)}
}
fa.onAuthStateChanged(u=>{if(!u)auth();else if(!signingUp)u.emailVerified?home():verify()});
