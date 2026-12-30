// Teman, chat pribadi, dan profil pemain
(()=>{
const box=document.createElement('div');box.id='soc';box.hidden=true;document.body.append(box);
let stop=null,token=0;
const uid=()=>fa.currentUser.uid,pid=o=>[uid(),o].sort().join('_'),ref=o=>db.collection('friends').doc(pid(o));
const player=async id=>(await db.collection('board').doc(id).get()).data()||{name:'Pemain',xp:0};
const title=p=>{const t=TITLES.find(x=>x[0]===p.title);return gelarTag(t&&lvl(p.xp)>=t[2]?t[0]:'member')};
const card=(id,p,extra='')=>`<div class="frow"><button class="fp" data-uid="${esc(id)}">${avatar(p,'ava')}<span><b>${esc(p.name)}</b><small>Lv ${lvl(p.xp)}</small></span></button>${extra}</div>`;
const status=p=>{if(p.done===undefined)return'<p>Status belum tersedia. Pemain ini perlu membuka aplikasi dulu.</p>';
const L=lvl(p.xp);
return`<div class="card" style="align-self:stretch;text-align:left"><h2>Status Pemain</h2>${[['Pangkat',TIERS[tierOf(L)][0]],['Level',L],['Total XP',p.xp],['Yuri Koin',p.coins],['Streak',(p.lastDay>=day(1)?p.streak:0)+' hari'],['Materi lulus',p.done+'/'+LESSONS.length],['Akurasi 20 latihan terakhir',p.acc<0?'belum ada':p.acc+'%']].map(x=>`<p class="stat"><span>${x[0]}</span><b>${esc(x[1])}</b></p>`).join('')}</div>`};
const close=()=>{token++;if(stop)stop();stop=null};
const open=(head,body,cls='')=>{box.hidden=false;box.className=cls;box.innerHTML=`<header><button data-s="${cls==='chat'?'list':'close'}">‹</button><b>${head}</b></header>${body}`};
const fail=e=>{const m=box.querySelector('.msg')||box;m.insertAdjacentHTML('beforeend',`<p>Gagal: ${esc(e.message)}</p>`)};

function list(){
close();const me=token;
open('Teman','<div class="find"><input id="fq" placeholder="Cari nickname (harus persis)" maxlength="40"><button data-s="find">Cari</button></div><div id="found"></div><div class="msg">Memuat…</div>');
stop=db.collection('friends').where('users','array-contains',uid()).onSnapshot(async s=>{
const rows=await Promise.all(s.docs.map(async d=>{const f=d.data(),o=f.users.find(x=>x!==uid());return{f,o,p:await player(o)}}));
if(me!==token)return;
const part=(label,l,btn)=>l.length?`<h3>${label}</h3>${l.map(r=>card(r.o,r.p,btn(r))).join('')}`:'';
box.querySelector('.msg').innerHTML=part('Permintaan masuk',rows.filter(r=>r.f.status==='pending'&&r.f.from!==uid()),r=>`<button data-s="yes" data-o="${r.o}">Terima</button><button data-s="no" data-o="${r.o}">✕</button>`)
+part('Teman',rows.filter(r=>r.f.status==='ok'),r=>`<button data-s="chat" data-o="${r.o}">💬</button>`)
+part('Menunggu diterima',rows.filter(r=>r.f.status==='pending'&&r.f.from===uid()),r=>`<button data-s="no" data-o="${r.o}">Batal</button>`)||'<p>Belum ada teman. Cari nickname temanmu di atas.</p>';
},fail);
}

async function profile(o){
close();const me=token;open('Profil','<div class="msg">Memuat…</div>');
try{
const p=await player(o),f=o===uid()?null:(await ref(o).get()).data();
if(me!==token)return;
const b=(s,t)=>`<button data-s="${s}" data-o="${o}">${t}</button>`;
const act=o===uid()?'':!f?b('add','➕ Tambah teman'):f.status==='ok'?b('chat','💬 Chat')+b('del','Hapus teman'):f.from===uid()?b('no','Batalkan permintaan'):b('yes','Terima pertemanan')+b('no','Tolak');
box.querySelector('.msg').innerHTML=`<div class="prof">${avatar(p,'ava')}<h2>${esc(p.name)}</h2>${title(p)}<p>Level ${lvl(p.xp)} · ${p.xp} XP</p>${etalase(p.pajang,false)}${act}${status(p)}</div>`;
}catch(e){fail(e)}
}

async function chat(o){
close();const me=token,p=await player(o);
if(me!==token)return;
open(`<button class="fp" data-uid="${esc(o)}">${esc(p.name)}</button><label>🖼️<input id="wall" type="file" accept="image/*" hidden></label>`,'<div class="msg"></div><div class="send"><input id="txt" maxlength="500" placeholder="Tulis pesan"><button data-s="send">Kirim</button></div>','chat');
box.dataset.o=o;
const msg=box.querySelector('.msg');
const a=ref(o).onSnapshot(d=>{const w=(d.data()||{}).wall||'';msg.style.backgroundImage=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(w)?`url(${w})`:''},fail);
const b=ref(o).collection('messages').orderBy('at','desc').limit(40).onSnapshot(s=>{
msg.innerHTML=s.docs.map(d=>d.data()).reverse().map(m=>`<p class="${m.from===uid()?'mine':''}">${esc(m.text)}</p>`).join('');
msg.scrollTop=msg.scrollHeight;
},fail);
stop=()=>{a();b()};
}

function send(){
const i=box.querySelector('#txt'),text=i.value.trim();if(!text)return;i.value='';
ref(box.dataset.o).collection('messages').add({from:uid(),text,at:firebase.firestore.FieldValue.serverTimestamp()}).catch(fail);
}

async function setWall(file){
const img=await createImageBitmap(file),c=document.createElement('canvas'),k=Math.min(1,720/img.width);
c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
let q=.7,data=c.toDataURL('image/jpeg',q);
while(data.length>=140000&&q>.2)data=c.toDataURL('image/jpeg',q-=.1);
if(data.length>=140000)throw new Error('gambar terlalu besar');
await ref(box.dataset.o).update({wall:data});
}

document.addEventListener('click',async e=>{
if(e.target.closest('.fbtn'))return list();
const s=e.target.closest('[data-s]'),u=e.target.closest('[data-uid]');
if(!s)return u&&profile(u.dataset.uid);
const act=s.dataset.s,o=s.dataset.o;
try{
if(act==='close'){close();box.hidden=true}
else if(act==='list')list();
else if(act==='chat')chat(o);
else if(act==='send')send();
else if(act==='add'){await ref(o).set({users:[uid(),o].sort(),from:uid(),status:'pending'});profile(o)}
else if(act==='yes'){await ref(o).update({status:'ok'});list()}
else if(act==='no'){await ref(o).delete();list()}
else if(act==='del'){if(s.dataset.sure){await ref(o).delete();list()}else{s.dataset.sure=1;s.textContent='Tekan lagi untuk hapus'}}
else if(act==='find'){
const q=box.querySelector('#fq').value.trim(),out=box.querySelector('#found');if(!q)return;
const r=(await db.collection('board').where('name','==',q).limit(10).get()).docs.filter(d=>d.id!==uid());
out.innerHTML=r.map(d=>card(d.id,d.data())).join('')||'<p>Nickname tidak ditemukan.</p>';
}
}catch(err){fail(err)}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='txt')send()});
document.addEventListener('change',e=>{if(e.target.id==='wall'&&e.target.files[0])setWall(e.target.files[0]).catch(fail)});
})();
