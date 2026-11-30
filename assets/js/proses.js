
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MAT, box, cyl, ramGrid, growBox, growBoxL, makeTag, clamp01, seg, ease, lerp, setDefaultScene } from './common.js';
import { makeWorker, setTool, setWorker, pose, makeDirt } from './worker.js';

setTimeout(()=>{ if(!window.__prosesReady) document.getElementById('fallback').style.display='flex'; }, 9000);

const app=document.getElementById('app');
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
app.appendChild(renderer.domElement);

const scene=new THREE.Scene();
setDefaultScene(scene);
scene.background=new THREE.Color(0x9fc7e8);
scene.fog=new THREE.Fog(0x9fc7e8,80,180);
const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,0.1,400);
camera.position.set(5.2,3.0,6.0);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.set(0,0.7,0); controls.enableDamping=true;
controls.maxPolarAngle=Math.PI*0.52; controls.minDistance=0.7; controls.maxDistance=40;

scene.add(new THREE.HemisphereLight(0xdff2ff,0x5d7a4a,0.95));
const sun=new THREE.DirectionalLight(0xfff3d6,1.6);
sun.position.set(10,16,8); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-14; sun.shadow.camera.right=14;
sun.shadow.camera.top=14; sun.shadow.camera.bottom=-14; sun.shadow.camera.far=60;
scene.add(sun);

/* ================= LINGKUNGAN & ELEMEN PAGAR ================= */
const BAY=2.8, COLX=BAY/2;
const EL={}, ST={}, TG={};
{
  const grass=new THREE.Mesh(new THREE.PlaneGeometry(80,80),MAT.grass);
  grass.rotation.x=-Math.PI/2; grass.position.y=-0.46; grass.receiveShadow=true; scene.add(grass);
  box(9,0.03,4.4,MAT.soil,0.4,-0.015,0.4,scene);
  // properti tetap: tumpukan batu, pasir, gulungan kain
  const pile=new THREE.Group(); pile.position.set(-2.9,0,1.15); scene.add(pile);
  [[0,0.09,0,.17],[-0.2,0.08,0.12,.14],[0.18,0.08,0.1,.15],[0,0.24,0.02,.14],[-0.1,0.22,-0.1,.12]].forEach(p=>{
    const s=new THREE.Mesh(new THREE.SphereGeometry(p[3],9,7),MAT.stone);
    s.position.set(p[0],p[1],p[2]); s.castShadow=true; pile.add(s); });
  const sand=new THREE.Mesh(new THREE.ConeGeometry(0.55,0.5,14),MAT.sand);
  sand.position.set(3.6,0.25,0.75); sand.castShadow=true; scene.add(sand); ST.sandPile=sand;
  cyl(0.13,1.1,MAT.fabric,2.5,0.13,-0.55,scene,'z');
  cyl(0.13,1.1,MAT.fabric,2.75,0.13,-0.5,scene,'z');
  const splitPile=new THREE.Mesh(new THREE.ConeGeometry(0.45,0.38,12),MAT.split);
  splitPile.position.set(3.75,0.19,1.85); splitPile.castShadow=true; scene.add(splitPile);
}
EL.trench=box(BAY+0.6,0.44,0.52,MAT.soilD,0,-0.235,0,scene);
const mound=new THREE.Mesh(new THREE.ConeGeometry(0.7,0.45,12),MAT.soil);
mound.position.set(-0.6,0.22,0.85); mound.castShadow=true; scene.add(mound); EL.mound=mound;
EL.found=growBox(BAY+0.6,0.45,0.5,MAT.stone,0,-0.45,0,scene);
EL.sloofRebar=new THREE.Group(); scene.add(EL.sloofRebar);
[-0.045,0.045].forEach(dz=>[-0.05,0.05].forEach(dy=>cyl(0.011,BAY+0.5,MAT.rebar,0,0.1+dy,dz,EL.sloofRebar,'x')));
for(let x=-BAY/2+0.1;x<=BAY/2-0.05;x+=0.28){
  const ring=new THREE.Group();
  cyl(0.005,0.17,MAT.begel,0,0,-0.05,ring,'y'); cyl(0.005,0.17,MAT.begel,0,0,0.05,ring,'y');
  cyl(0.005,0.1,MAT.begel,0,-0.085,0,ring,'z'); cyl(0.005,0.1,MAT.begel,0,0.085,0,ring,'z');
  ring.position.set(x,0.1,0); EL.sloofRebar.add(ring);
}
EL.sloof=growBoxL(BAY+0.6,0.2,0.15,MAT.conc,-(BAY+0.6)/2,0.1,0,scene);
EL.colRebar=new THREE.Group(); scene.add(EL.colRebar);
EL.formwork=new THREE.Group(); scene.add(EL.formwork);
EL.columns=[];
[-COLX,COLX].forEach(cx=>{
  [-0.04,0.04].forEach(dx=>[-0.04,0.04].forEach(dz=>cyl(0.011,1.75,MAT.rebar,cx+dx,0.95,dz,EL.colRebar,'y')));
  for(let y=0.2;y<=1.6;y+=0.15){
    const ring=new THREE.Group();
    cyl(0.005,0.105,MAT.begel,-0.0525,y,0,ring,'z'); cyl(0.005,0.105,MAT.begel,0.0525,y,0,ring,'z');
    cyl(0.005,0.105,MAT.begel,0,y,-0.0525,ring,'x'); cyl(0.005,0.105,MAT.begel,0,y,0.0525,ring,'x');
    ring.position.x=cx; EL.colRebar.add(ring);
  }
  box(0.23,1.5,0.23,MAT.wood,cx,0.95,0,EL.formwork);
  EL.columns.push(growBox(0.15,1.6,0.15,MAT.conc,cx,0.2,0,scene));
});
EL.ram=new THREE.Group(); scene.add(EL.ram);
{
  const g=ramGrid(BAY-0.15,1.35,0.125);
  g.geometry.translate((BAY-0.15)/2,0,0);
  g.position.set(-COLX+0.075,0.875,0); EL.ram.add(g); EL.ramGrid=g;
  EL.ramRoll=cyl(0.05,1.35,MAT.begel,0,0.875,0,EL.ram,'y');
}
EL.panel=growBox(BAY-0.15,1.35,0.026,MAT.fabric,0,0.2,0,scene);
EL.plaster=growBox(BAY-0.15,1.35,0.012,MAT.plaster,0,0.2,0.02,scene);
EL.paint=growBox(BAY-0.15,1.35,0.008,MAT.paint,0,0.2,0.032,scene);
EL.beam=growBoxL(BAY+0.6,0.15,0.12,MAT.conc,-(BAY+0.6)/2,1.625,0,scene);
EL.coping=growBoxL(BAY+0.7,0.1,0.26,MAT.concD,-(BAY+0.7)/2,1.75,0,scene);

/* ================= STASIUN ADUK ================= */
const SX=2.55, SZ=1.55;
ST.group=new THREE.Group(); scene.add(ST.group);
{
  box(1.6,0.07,1.1,MAT.steel,SX,0.035,SZ,ST.group); // bak adukan (lantai aduk)
  const mkPile=(mat,y)=>{ const m=new THREE.Mesh(new THREE.ConeGeometry(0.46,0.2,14),mat);
    m.position.set(SX,y,SZ); m.castShadow=true; ST.group.add(m); return m; };
  ST.layerSand=mkPile(MAT.sand,0.17);
  ST.layerCement=mkPile(MAT.cement,0.26);
  ST.layerSplit=mkPile(MAT.split,0.35);
  ST.pileDry=mkPile(MAT.drymix,0.22); ST.pileDry.scale.set(1.15,1.4,1.15);
  ST.pileWet=mkPile(MAT.wetmix,0.22); ST.pileWet.scale.set(1.15,1.3,1.15);
  // sak semen
  ST.sack=box(0.56,0.15,0.4,MAT.sack,1.62,0.1,1.05,ST.group); ST.sack.rotation.y=0.4;
  // ember takar berjajar
  ST.buckets=[];
  [[1.8,'1'],[2.55,'2'],[3.3,'3']].forEach(b=>{
    const bk=cyl(0.14,0.26,MAT.bucket,b[0],0.13,2.5,ST.group,'y',0.11); ST.buckets.push(bk);
  });
  // ember air + airnya
  ST.waterBucket=cyl(0.15,0.28,MAT.bucket,3.35,0.14,1.0,ST.group,'y',0.12);
  cyl(0.13,0.02,MAT.water,3.35,0.27,1.0,ST.group);
  // aliran air saat menuang
  ST.stream=cyl(0.016,0.55,MAT.water,2.95,0.42,1.32,ST.group);
  ST.stream.rotation.z=0.35; ST.stream.visible=false;
  // bak celup kain (adonan encer untuk panel)
  ST.dipPan=box(1.1,0.12,0.6,MAT.steel,0.4,0.06,1.7,ST.group);
  ST.dipSlurry=box(1.0,0.03,0.5,MAT.wetmix,0.4,0.12,1.7,ST.group);
  // kain yang dicelup (muncul di bab panel)
  ST.dipCloth=box(0.8,0.02,0.5,MAT.fabric,0.4,0.2,1.7,ST.group);
  ST.dipCloth.visible=false;
  // semprotan curing
  ST.spray=cyl(0.012,0.5,MAT.water,0,0,0,scene); ST.spray.visible=false;
}
/* label presisi */
TG.trenchW=makeTag(scene,'LEBAR GALIAN 50 cm',0.85); TG.trenchW.position.set(0,0.45,-0.55);
TG.trenchD=makeTag(scene,'DALAM 45 cm',0.8); TG.trenchD.position.set(2.15,0.3,0.3);
TG.sack=makeTag(scene,'SEMEN 50 kg',0.8); TG.sack.position.set(1.62,0.55,1.05);
TG.b1=makeTag(scene,'1 • SEMEN',0.75,'#7CFC98'); TG.b1.position.set(1.8,0.62,2.5);
TG.b2=makeTag(scene,'2 • PASIR',0.75,'#7CFC98'); TG.b2.position.set(2.55,0.62,2.5);
TG.b3=makeTag(scene,'3 • SPLIT',0.75,'#7CFC98'); TG.b3.position.set(3.3,0.62,2.5);
TG.water=makeTag(scene,'AIR ±½ EMBER',0.8,'#7CC4FC'); TG.water.position.set(3.0,0.85,1.3);
TG.consist=makeTag(scene,'KONSISTENSI PAS ✓',0.85,'#7CFC98'); TG.consist.position.set(SX,0.95,SZ);
TG.begel=makeTag(scene,'BEGEL Ø6 • JARAK 15 cm',0.8); TG.begel.position.set(-COLX,1.95,0.3);
TG.ram=makeTag(scene,'KAWAT RAM • LUBANG 2,5 cm',0.85); TG.ram.position.set(0,1.85,0.3);
TG.panel=makeTag(scene,'KAIN + RAM + KAIN = 3 cm',0.85); TG.panel.position.set(0,0.55,0.75);
TG.height=makeTag(scene,'TINGGI TOTAL 1,8 m ✓',0.95,'#7CFC98'); TG.height.position.set(0,2.25,0.4);
const ALL_TAGS=Object.values(TG);
/* pekerja: pabrik + pose dari worker.js */
const W1=makeWorker(scene,0xd9534f,0x2b3a67);
const W2=makeWorker(scene,0x2e7d5b,0x4a3728);
W1.g.position.set(-1.8,0,1.6); W2.g.position.set(1.8,0,1.6);
const workers=[W1,W2];

/* efek gali dari worker.js */
const dirt=makeDirt(scene,{patchY:0.012});

/* ================= BAB-BAB (total 180 detik) ================= */
const MIX=[
 {f:[0,0.13], d:'Bahan digelar di stasiun aduk: sak semen 50 kg dibuka, tumpukan pasir & split disiapkan, ember air penuh. Semua dekat bak adukan biar sekali angkut.',
  w1:{p:[1.35,1.4],f:1.4,a:'carry',tool:null}, w2:{p:[3.35,2.05],f:-2.4,a:'point',tool:null}},
 {f:[0.13,0.31], d:'TAKAR PAKAI EMBER — patokannya ember, bukan kira-kira: 1 ember SEMEN, 2 ember PASIR, 3 ember SPLIT untuk cor 1:2:3. Untuk panel kain: 1 semen : 2 pasir, tanpa split.',
  w1:{p:[1.9,1.45],f:1.5,a:'scoop',tool:'shovel'}, w2:{p:[2.55,2.4],f:Math.PI,a:'hold',tool:null}},
 {f:[0.31,0.47], d:'Tuang berurutan ke bak adukan: pasir dulu diratakan, semen ditabur di atasnya, split terakhir. Urutan ini bikin adukan cepat rata.',
  w1:{p:[1.95,1.3],f:1.5,a:'pour',tool:null}, w2:{p:[3.2,1.5],f:-1.6,a:'scoop',tool:'shovel'}},
 {f:[0.47,0.65], d:'ADUK KERING dulu — cangkul dibolak-balik dari dua sisi sampai warnanya rata. Belum dikasih air sama sekali di tahap ini.',
  w1:{p:[1.9,1.5],f:1.5,a:'mix',tool:'shovel'}, w2:{p:[3.2,1.55],f:-1.6,a:'mix',tool:'shovel'}},
 {f:[0.65,0.80], d:'Buat kawah di tengah gundukan, tuang AIR ±½ ember SEDIKIT DEMI SEDIKIT. Sekali tuang semua = encer dan cor-nya lemah.',
  w1:{p:[1.9,1.5],f:1.5,a:'mix',tool:'shovel'}, w2:{p:[3.3,1.15],f:-1.9,a:'pour',tool:'bucket'}},
 {f:[0.80,0.93], d:'ADUK BASAH sampai homogen: warna abu gelap rata, tidak ada gumpalan kering, tidak berair. Ini adukan yang siap pakai.',
  w1:{p:[1.9,1.5],f:1.5,a:'mix',tool:'shovel'}, w2:{p:[3.2,1.55],f:-1.6,a:'mix',tool:'shovel'}},
 {f:[0.93,1.01], d:'UJI KONSISTENSI: adukan diangkat pakai sekop — nempel, tidak langsung jatuh, tidak encer. Pas! Siap diangkut ember ke titik cor.',
  w1:{p:[2.0,1.65],f:1.2,a:'trowel',tool:'trowel',blob:true}, w2:{p:[3.25,1.95],f:-2.8,a:'thumbsup',tool:null}},
];
const CH=[
 {dur:15, short:'Ukur & Gali', name:'Ukur & Gali Pondasi',
  d:'Tarik benang ukur, pasang patok, lalu gali pondasi menerus: lebar 50 cm, dalam 45 cm. Dinding galian dibuat tegak, dasar diratakan.',
  cam:[[5.2,3.0,6.0],[0,0.7,0]],
  w1:{p:[-0.5,0.8],f:Math.PI,a:'dig',tool:'shovel'}, w2:{p:[1.2,0.85],f:Math.PI,a:'dig',tool:'shovel'}},
 {dur:45, short:'Racik & Aduk', name:'Racik & Aduk Adukan — DETAIL',
  d:'', cam:[[4.3,1.6,3.95],[2.55,0.3,1.55]], mix:true},
 {dur:12, short:'Batu Pondasi', name:'Pasang Batu Pondasi',
  d:'Batu belah disusun pakai adukan 1 semen : 4 pasir (hasil racikan tadi), celah diisi penuh, diratakan sampai setinggi tanah.',
  cam:[[4.2,2.2,4.6],[0,0.3,0]],
  w1:{p:[-2.2,0.95],f:Math.PI/2,a:'lift',tool:null}, w2:{p:[-0.3,0.6],f:Math.PI,a:'trowel',tool:'trowel'}},
 {dur:15, short:'Tulangan', name:'Pasang Tulangan Besi',
  d:'Tulangan sloof (4 besi Ø10 + begel Ø6) dipasang, tulangan kolom didirikan dan diikat kawat bendrat. Jarak begel kolom rapat: tiap 15 cm.',
  cam:[[-2.7,1.5,2.7],[-1.2,0.9,0]],
  w1:{p:[0.9,0.6],f:Math.PI,a:'hold',tool:null}, w2:{p:[-1.05,0.55],f:Math.PI,a:'staple',tool:'hammer'}},
 {dur:15, short:'Cor', name:'Cor Sloof & Kolom',
  d:'Sloof dicor lebih dulu, lalu bekisting kolom dipasang dan dicor 1:2:3 sedikit demi sedikit sambil ditusuk-tusuk tongkat (digetar) supaya padat, tidak keropos.',
  cam:[[-4.2,2.3,4.4],[0,0.8,0]],
  w1:{p:[-1.05,0.55],f:Math.PI,a:'pour',tool:'bucket'}, w2:{p:[0.6,0.55],f:Math.PI,a:'vibrate',tool:'stick'}},
 {dur:15, short:'Kawat Ram', name:'Bentang Kawat Ram',
  d:'Kawat ram galvanis (lubang 2,5 cm) dibentangkan antar kolom dari gulungan, ditarik kencang, lalu diikat kawat bendrat ke kolom dan sloof. Ini tulangan panelnya.',
  cam:[[2.8,1.5,2.9],[0.5,0.9,0]],
  w1:{p:[-1.6,0.5],f:Math.PI,a:'staple',tool:'hammer'}, w2:{p:[1.55,0.5],f:Math.PI,a:'hold',tool:null}},
 {dur:18, short:'Panel Kain', name:'Celup & Tempel Panel Kain–Semen',
  d:'Kain geotekstil dibasahi, dicelup bak adonan encer 1:2 sampai meresap, lalu ditempel di KEDUA sisi kawat ram dan ditekan rata. Susunannya: kain + kawat ram + kain.',
  cam:[[3.4,1.7,3.9],[0.2,0.8,0.6]],
  w1:{p:[0.7,0.55],f:Math.PI,a:'press',tool:null}, w2:{p:[-0.9,0.5],f:Math.PI,a:'hold',tool:null}},
 {dur:15, short:'Plester', name:'Lapis Penguat + Plester',
  d:'Lapisi lagi adonan sampai kawat ram tertutup semua (tebal total ±3 cm), lalu plester sisi luar 1:3 dan diratakan sekop dari ujung ke ujung.',
  cam:[[4.4,2.2,4.6],[0,0.9,0]],
  w1:{p:[0,0.55],f:Math.PI,a:'trowel',tool:'trowel'}, w2:{p:[1.95,1.35],f:1.5,a:'mix',tool:'shovel'}},
 {dur:8, short:'Curing', name:'Curing — Siram Air',
  d:'Panel yang baru jadi disiram air pakai gayung supaya mengering perlahan dan tidak retak rambut. Diulang tiap hari selama 3–7 hari.',
  cam:[[3.8,1.9,4.2],[0,0.9,0]],
  w1:{p:[0,0.55],f:Math.PI,a:'spray',tool:'gayung'}, w2:{p:[0.8,0.75],f:Math.PI,a:'carry',tool:'bucket'}},
 {dur:12, short:'Balok + Topi', name:'Balok Atas + Topi Pagar',
  d:'Balok atas 12×15 dicor mengikat semua ujung kolom, lalu ditutup topi pagar supaya air hujan tidak merembes masuk ke panel.',
  cam:[[4.6,2.6,5.0],[0,1.1,0]],
  w1:{p:[0.4,0.55],f:Math.PI,a:'lift',tool:null}, w2:{p:[-0.9,0.55],f:Math.PI,a:'lift',tool:null}},
 {dur:5, short:'Cat Anti-UV', name:'Cat Anti-UV',
  d:'Sentuhan wajib terakhir: cat anti-UV satu lapis rata. Geotekstil itu plastik — tanpa ini dia getas kena matahari dalam 1–2 tahun.',
  cam:[[3.2,1.7,3.4],[0,1.0,0]],
  w1:{p:[0,0.5],f:Math.PI,a:'paint',tool:'roller'}, w2:{p:[1.7,0.65],f:Math.PI,a:'hold',tool:'bucket'}},
 {dur:5, short:'Selesai', name:'Selesai — Cek Ukuran Akhir',
  d:'Satu bidang pagar jadi dan dicek: tinggi total 1,8 m pas. Rangka cor 1:2:3 + panel kain–semen bertulang kawat ram. Tinggal ulangi ke bidang berikutnya.',
  cam:[[5.6,3.2,6.4],[0,0.9,0]],
  w1:{p:[-0.85,1.35],f:0,a:'thumbsup',tool:null}, w2:{p:[0.95,1.35],f:0,a:'thumbsup',tool:null}},
];
const STARTS=[]; { let acc=0; CH.forEach(c=>{ STARTS.push(acc); acc+=c.dur; }); }
const TOTAL=STARTS[STARTS.length-1]+CH[CH.length-1].dur;
let T=0, playing=true, speed=1, autoCam=true, tagsOn=true, curCh=-1, curSub=-1, camHold=false;

const chipsEl=document.getElementById('chips');
CH.forEach((c,i)=>{
  const b=document.createElement('button'); b.className='chip'; b.textContent=(i+1)+'. '+c.short;
  b.addEventListener('click',()=>{ T=STARTS[i]+0.01; curCh=-1; curSub=-1; camHold=false; });
  chipsEl.appendChild(b);
});
function fmt(s){ return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'); }
function tag(sp,v){ sp.visible=v&&tagsOn; }
function onChapter(idx){
  const c=CH[idx];
  document.getElementById('stageTitle').textContent='Bab '+(idx+1)+'/12 — '+c.name;
  document.getElementById('stageDesc').textContent=c.mix?MIX[0].d:c.d;
  if(!c.mix){ setWorker(W1,c.w1); setWorker(W2,c.w2); }
  if(idx===0) dirt.reset();
  curSub=-1; camHold=false;
  [...chipsEl.children].forEach((ch,i)=>ch.classList.toggle('on',i===idx));
}
function applyChapter(idx,p,t){
  const gY=(m,v)=>{ m.visible=v>0.01; m.scale.y=Math.max(v,0.001); };
  const gX=(m,v)=>{ m.visible=v>0.01; m.scale.x=Math.max(v,0.001); };
  ALL_TAGS.forEach(sp=>sp.visible=false);
  ST.group.visible=idx>=1;
  ST.spray.visible=false;
  // keadaan dasar per bab (kumulatif)
  EL.trench.visible=(idx===0); if(idx===0) EL.trench.scale.x=ease(seg(p,0,0.7));
  EL.mound.visible=(idx===0); if(idx===0) EL.mound.scale.setScalar(Math.max(ease(p),0.01));
  tag(TG.trenchW,idx===0); tag(TG.trenchD,idx===0);
  gY(EL.found, idx<2?0 : idx===2?ease(p) : 1);
  EL.sloofRebar.visible=(idx===3)||(idx===4&&p<0.3);
  EL.colRebar.visible=(idx===3&&p>=0.25)||(idx===4&&p<0.6);
  tag(TG.begel,idx===3);
  gX(EL.sloof, idx<4?0 : idx===4?seg(p,0.25,0.6) : 1);
  EL.formwork.visible=(idx===4&&p>=0.3&&p<0.92);
  EL.formwork.position.z=(idx===4)?seg(p,0.8,0.95)*0.55:0;
  EL.columns.forEach(c=>gY(c, idx<4?0 : idx===4?seg(p,0.35,0.9) : 1));
  if(idx<5){ EL.ram.visible=false; }
  else{
    EL.ram.visible=true;
    const v=idx===5?ease(p):1;
    EL.ramGrid.scale.x=Math.max(v,0.001);
    EL.ramRoll.visible=(idx===5&&p<0.98);
    EL.ramRoll.position.x=-COLX+0.075+(BAY-0.15)*v;
  }
  tag(TG.ram,idx===5);
  ST.dipCloth.visible=(idx===6&&p<0.32);
  if(idx===6&&p<0.32) ST.dipCloth.position.y=0.2+0.05*Math.sin(t*3);
  gY(EL.panel, idx<6?0 : idx===6?seg(p,0.3,1) : 1);
  tag(TG.panel,idx===6&&p>0.55);
  gY(EL.plaster, idx<7?0 : idx===7?seg(p,0.1,0.95) : 1);
  gX(EL.beam, idx<9?0 : idx===9?seg(p,0,0.55) : 1);
  gX(EL.coping, idx<9?0 : idx===9?seg(p,0.55,1) : 1);
  gY(EL.paint, idx<10?0 : idx===10?seg(p,0.05,0.95) : 1);
  tag(TG.height,idx===11);
  // gerakan menyapu pekerja di bab bergerak-horizontal
  if(idx===7) W1.target.x=-1.05+2.1*p;
  if(idx===8){ W1.target.x=-1.1+2.2*p; W2.target.x=W1.target.x+0.75;
    ST.spray.visible=true;
    ST.spray.position.set(W1.g.position.x+0.05,0.95,0.32);
    ST.spray.rotation.x=0.6; }
  if(idx===10) W1.target.x=-1.05+2.1*p;
  if(idx===6){
    if(p<0.3){ W1.target.set(0.1,0,1.0); W1.face=Math.PI; if(W1.action!=='carry'){ W1.action='carry'; setTool(W1,'roll'); } }
    else if(W1.action!=='press'){ W1.action='press'; setTool(W1,null); W1.target.set(0.7,0,0.55); W1.face=Math.PI; }
  }
  /* ===== BAB ADUK: sub-langkah ===== */
  if(idx===1){
    const si=MIX.findIndex(m=>p>=m.f[0]&&p<m.f[1]);
    const sub=MIX[Math.max(0,si)];
    if(si!==curSub&&si>=0){ curSub=si;
      document.getElementById('stageDesc').textContent=sub.d;
      setWorker(W1,sub.w1); setWorker(W2,sub.w2);
    }
    ST.layerSand.visible=p>=0.33&&p<0.47;
    ST.layerCement.visible=p>=0.38&&p<0.47;
    ST.layerSplit.visible=p>=0.43&&p<0.47;
    ST.pileDry.visible=p>=0.47&&p<0.80;
    ST.pileWet.visible=p>=0.80;
    ST.sack.rotation.z=seg(p,0.36,0.45)*-0.65;
    tag(TG.sack,p<0.47);
    tag(TG.b1,p>=0.15&&p<0.31); tag(TG.b2,p>=0.20&&p<0.31); tag(TG.b3,p>=0.25&&p<0.31);
    const pouring=p>=0.67&&p<0.79;
    ST.stream.visible=pouring;
    tag(TG.water,pouring);
    tag(TG.consist,p>=0.93);
  } else {
    ST.layerSand.visible=ST.layerCement.visible=ST.layerSplit.visible=false;
    ST.pileDry.visible=false;
    ST.pileWet.visible=idx>1;
    ST.sack.rotation.z=0;
    ST.stream.visible=false;
  }
}
document.getElementById('btnPlay').addEventListener('click',e=>{
  playing=!playing; e.target.textContent=playing?'⏸ Jeda':'▶ Putar';
});
document.getElementById('btnRestart').addEventListener('click',()=>{ T=0; curCh=-1; curSub=-1; });
document.getElementById('selSpeed').addEventListener('change',e=>speed=parseFloat(e.target.value));
document.getElementById('tCam').addEventListener('change',e=>autoCam=e.target.checked);
document.getElementById('tWorker').addEventListener('change',e=>workers.forEach(w=>w.g.visible=e.target.checked));
document.getElementById('tTags').addEventListener('change',e=>tagsOn=e.target.checked);
renderer.domElement.addEventListener('pointerdown',()=>camHold=true);

/* ================= LOOP ================= */
const clock=new THREE.Clock();
const camPosV=new THREE.Vector3(), camTgtV=new THREE.Vector3();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),0.05), t=clock.elapsedTime;
  if(playing) T=(T+dt*speed)%TOTAL;
  let idx=CH.length-1;
  for(let i=0;i<CH.length;i++){ if(T>=STARTS[i]&&T<STARTS[i]+CH[i].dur){ idx=i; break; } }
  const p=(T-STARTS[idx])/CH[idx].dur;
  if(idx!==curCh){ curCh=idx; onChapter(idx); }
  applyChapter(idx,p,t);
  document.getElementById('bar').style.width=(T/TOTAL*100)+'%';
  document.getElementById('timeRead').textContent=fmt(T)+' / '+fmt(TOTAL);
  if(autoCam&&!camHold){
    const c=CH[idx].cam;
    camPosV.set(c[0][0],c[0][1],c[0][2]); camTgtV.set(c[1][0],c[1][1],c[1][2]);
    const k=1-Math.exp(-1.4*dt);
    camera.position.lerp(camPosV,k); controls.target.lerp(camTgtV,k);
  }
  workers.forEach(w=>{
    if(!w.g.visible) return;
    const k=1-Math.exp(-3.2*dt);
    w.g.position.lerp(w.target,k);
    let da=w.face-w.g.rotation.y;
    while(da>Math.PI) da-=Math.PI*2; while(da<-Math.PI) da+=Math.PI*2;
    w.g.rotation.y+=da*k;
    pose(w,t);
  });
  dirt.update(dt,t,workers);
  controls.update(); renderer.render(scene,camera);
}
window.__prosesReady=true;
animate();
addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
