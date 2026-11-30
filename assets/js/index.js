
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { box, setDefaultScene } from './common.js';
import { makeWorker, setTool, setWorker, pose, makeDirt } from './worker.js';

window.addEventListener('error', e=>{ if(String(e.message||'').includes('three')) document.getElementById('fallback').style.display='flex'; }, true);
setTimeout(()=>{ if(!window.__pagarReady) document.getElementById('fallback').style.display='flex'; }, 9000);

/* ============ RENDERER / SCENE ============ */
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
setDefaultScene(scene);
scene.background = new THREE.Color(0x9fc7e8);
scene.fog = new THREE.Fog(0x9fc7e8, 70, 160);

const camera = new THREE.PerspectiveCamera(45, innerWidth/innerHeight, 0.1, 400);
camera.position.set(17,13,26);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0,0.8,0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI*0.495;

scene.add(new THREE.HemisphereLight(0xdff2ff, 0x5d7a4a, 0.95));
const sun = new THREE.DirectionalLight(0xfff3d6, 1.6);
sun.position.set(18,26,14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-24; sun.shadow.camera.right=24;
sun.shadow.camera.top=24; sun.shadow.camera.bottom=-24;
sun.shadow.camera.far=80;
scene.add(sun);

/* ============ TEKSTUR PROSEDURAL ============ */
function canvasTex(size, draw, repeat){
  const c=document.createElement('canvas'); c.width=c.height=size;
  draw(c.getContext('2d'), size);
  const t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(repeat,repeat);
  t.anisotropy=4; return t;
}
const texGrass = canvasTex(256,(g,s)=>{
  g.fillStyle='#6da354'; g.fillRect(0,0,s,s);
  for(let i=0;i<2600;i++){ g.fillStyle=`rgba(${40+Math.random()*40|0},${110+Math.random()*60|0},40,.5)`;
    g.fillRect(Math.random()*s, Math.random()*s, 2, 4+Math.random()*4); }
},30);
const texSoil = canvasTex(256,(g,s)=>{
  g.fillStyle='#8a6f4d'; g.fillRect(0,0,s,s);
  for(let i=0;i<1600;i++){ g.fillStyle=`rgba(${90+Math.random()*70|0},${70+Math.random()*50|0},40,.55)`;
    g.beginPath(); g.arc(Math.random()*s,Math.random()*s,1+Math.random()*3,0,7); g.fill(); }
},10);
const texFabric = canvasTex(256,(g,s)=>{
  g.fillStyle='#b9b3a4'; g.fillRect(0,0,s,s);
  g.strokeStyle='rgba(90,85,70,.55)'; g.lineWidth=2;
  for(let i=0;i<=s;i+=16){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,s); g.stroke();
    g.beginPath(); g.moveTo(0,i); g.lineTo(s,i); g.stroke(); }
  for(let i=0;i<900;i++){ g.fillStyle='rgba(120,115,95,.35)';
    g.fillRect(Math.random()*s,Math.random()*s,3,3); }
},3);
const texCement = canvasTex(256,(g,s)=>{
  g.fillStyle='#a7a7a2'; g.fillRect(0,0,s,s);
  for(let i=0;i<2200;i++){ const v=140+Math.random()*50|0;
    g.fillStyle=`rgba(${v},${v},${v-4},.4)`; g.fillRect(Math.random()*s,Math.random()*s,2,2); }
},2);
const texStone = canvasTex(256,(g,s)=>{
  g.fillStyle='#7d7468'; g.fillRect(0,0,s,s);
  for(let r=0;r<4;r++) for(let cix=0;cix<3;cix++){
    const x=cix*86+(r%2)*30, y=r*64;
    g.fillStyle=`rgb(${115+Math.random()*30|0},${105+Math.random()*25|0},${92+Math.random()*20|0})`;
    g.beginPath(); g.roundRect(x+4,y+4,78,56,16); g.fill();
    g.strokeStyle='rgba(50,45,38,.7)'; g.lineWidth=3; g.stroke(); }
},6);

/* ============ MATERIAL ============ */
const M = {
  grass:  new THREE.MeshStandardMaterial({map:texGrass, roughness:1}),
  soil:   new THREE.MeshStandardMaterial({map:texSoil, roughness:1}),
  found:  new THREE.MeshStandardMaterial({map:texStone, roughness:.95}),
  cor:    new THREE.MeshStandardMaterial({map:texCement, color:0xcfcfc9, roughness:.9}),
  corDark:new THREE.MeshStandardMaterial({map:texCement, color:0x9d9d97, roughness:.9}),
  panel:  new THREE.MeshStandardMaterial({map:texFabric, color:0xd8d2c2, roughness:.85}),
  mesh:   new THREE.LineBasicMaterial({color:0x3c4650, transparent:true, opacity:.75}),
  steel:  new THREE.MeshStandardMaterial({color:0x2f3b46, roughness:.45, metalness:.7}),
  steelBlue:new THREE.MeshStandardMaterial({color:0x35608a, roughness:.4, metalness:.55}),
  road:   new THREE.MeshStandardMaterial({color:0x3a3f45, roughness:1}),
  walk:   new THREE.MeshStandardMaterial({map:texCement, color:0xbfbfb9, roughness:1}),
  trunk:  new THREE.MeshStandardMaterial({color:0x6d4c2f, roughness:1}),
  leaf:   new THREE.MeshStandardMaterial({color:0x4e8a3f, roughness:1}),
  skin:   new THREE.MeshStandardMaterial({color:0xe8b98d, roughness:.8}),
  shirt:  new THREE.MeshStandardMaterial({color:0xd9534f, roughness:.8}),
  pants:  new THREE.MeshStandardMaterial({color:0x2b3a67, roughness:.8}),
  lamp:   new THREE.MeshStandardMaterial({color:0xffd166, emissive:0xffb52e, emissiveIntensity:.9}),
};
function makeLabel(text, scale=1){
  const c=document.createElement('canvas'); c.width=512; c.height=128;
  const g=c.getContext('2d');
  g.fillStyle='rgba(10,25,40,.88)'; g.beginPath(); g.roundRect(6,14,500,100,26); g.fill();
  g.strokeStyle='#ffd166'; g.lineWidth=5; g.stroke();
  g.fillStyle='#fff'; g.font='bold 56px Segoe UI, sans-serif';
  g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,256,66);
  const t=new THREE.CanvasTexture(c);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t, transparent:true, depthTest:false}));
  sp.scale.set(3.4*scale, 0.85*scale, 1); sp.renderOrder=99; return sp;
}
/* ============ LINGKUNGAN ============ */
const envGroup = new THREE.Group(); scene.add(envGroup);
{ // tanah di luar kavling
  const g = new THREE.Mesh(new THREE.PlaneGeometry(220,220), M.grass);
  g.rotation.x = -Math.PI/2; g.position.y = -0.42; g.receiveShadow = true; envGroup.add(g);
  // tanah kavling 8 x 25 (permukaan tanah asli, pondasi tertanam di bawahnya)
  const soil = new THREE.Mesh(new THREE.PlaneGeometry(8,25), M.soil);
  soil.rotation.x = -Math.PI/2; soil.position.y = 0.001; soil.receiveShadow = true; envGroup.add(soil);
  // jalan di depan (selatan, z > 14) + trotoar
  const road = new THREE.Mesh(new THREE.PlaneGeometry(60,6), M.road);
  road.rotation.x = -Math.PI/2; road.position.set(0,-0.40,17.6); road.receiveShadow = true; envGroup.add(road);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(60,1.8), M.walk);
  walk.rotation.x = -Math.PI/2; walk.position.set(0,-0.40,13.9); walk.receiveShadow = true; envGroup.add(walk);
  for(let x=-27;x<=27;x+=4){ const s=box(2,0.02,0.18,new THREE.MeshStandardMaterial({color:0xf5f5f0}),x,0.02-0.40,17.6,envGroup,false); s.castShadow=false; }
  // pohon di luar pagar
  function tree(x,z,s=1){
    const t=new THREE.Group();
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.09*s,0.13*s,1.4*s,8),M.trunk);
    trunk.position.y=0.7*s; trunk.castShadow=true; t.add(trunk);
    [[0,2,-0.4,1.05],[0.55,1.6,0.25,0.8],[-0.55,1.7,-0.2,0.75]].forEach(p=>{
      const f=new THREE.Mesh(new THREE.SphereGeometry(p[3]*s,10,8),M.leaf);
      f.position.set(p[0]*s,p[1]*s,(p[2])*s); f.castShadow=true; t.add(f); });
    t.position.set(x,-0.4,z); envGroup.add(t);
  }
  tree(-7,14.5,1.15); tree(7.5,15,0.95); tree(-6.5,-6,1.05); tree(6.8,-11,0.9);
  // orang skala 1,7 m di depan gerbang
  const p=new THREE.Group();
  const legL=box(0.13,0.8,0.15,M.pants,-0.11,0.4,0,p); const legR=box(0.13,0.8,0.15,M.pants,0.11,0.4,0,p);
  box(0.46,0.62,0.24,M.shirt,0,1.11,0,p);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.14,14,12),M.skin);
  head.position.y=1.57; head.castShadow=true; p.add(head);
  box(0.09,0.5,0.11,M.skin,-0.29,1.12,0,p); box(0.09,0.5,0.11,M.skin,0.29,1.12,0,p);
  p.position.set(-1.6,0,14.6); envGroup.add(p);
  const lb=makeLabel('orang 1,7 m',0.8); lb.position.set(-1.6,2.15,14.6); envGroup.add(lb);
  // 2 KUBANGAN ASLI di dalam tanah (posisi & ukuran PERKIRAAN dari foto satelit —
  // Semut belum ukur presisi; gampang digeser/diubah begitu ada ukuran asli)
  const pondWater=new THREE.MeshStandardMaterial({color:0x476b2a,roughness:.12,metalness:.05,transparent:true,opacity:.94});
  const pondDeep=new THREE.MeshStandardMaterial({color:0x2e2418,roughness:1});
  const pondRim=new THREE.MeshStandardMaterial({color:0x77613f,roughness:1});
  function pond(cx,cz,w,d,label){
    const g=new THREE.Group();
    box(w+0.5,0.05,d+0.5,pondDeep,cx,0.012,cz,g,false);            // dasar gelap cekungan
    box(w,0.055,d,pondWater,cx,0.03,cz,g,false);                    // air keruh hijau
    box(w+0.55,0.09,0.28,pondRim,cx,0.045,cz-d/2-0.12,g);           // tepian tanah
    box(w+0.55,0.09,0.28,pondRim,cx,0.045,cz+d/2+0.12,g);
    box(0.28,0.09,d+0.5,pondRim,cx-w/2-0.12,0.045,cz,g);
    box(0.28,0.09,d+0.5,pondRim,cx+w/2+0.12,0.045,cz,g);
    const tg=makeLabel(label,0.72); tg.position.set(cx,0.65,cz); g.add(tg);
    envGroup.add(g); return g;
  }
  pond(0.5,-7.8,4.2,6.0,'KUBANGAN 1 ±6×4 m');
  pond(-0.5,6.8,4.2,6.0,'KUBANGAN 2 ±6×4 m');
}

/* ============ GARIS UKURAN ============ */
const dimGroup = new THREE.Group(); scene.add(dimGroup);
function dimLine(a,b,label,labelPos){
  const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]);
  const line=new THREE.Line(geo,new THREE.LineDashedMaterial({color:0xff5533,dashSize:.35,gapSize:.2,linewidth:2}));
  line.computeLineDistances(); dimGroup.add(line);
  [a,b].forEach(p=>{ const s=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,8),new THREE.MeshBasicMaterial({color:0xff5533}));
    s.position.set(...p); dimGroup.add(s); });
  const lb=makeLabel(label,0.95); lb.position.set(...labelPos); dimGroup.add(lb);
}
dimLine([-4,0.15,13.6],[4,0.15,13.6],'8 m',[0,0.75,13.6]);            // lebar depan
dimLine([-5.1,0.15,-12.5],[-5.1,0.15,12.5],'25 m',[-5.1,0.75,0]);     // kedalaman sisi
dimLine([4.7,0,12.5],[4.7,1.8,12.5],'1,8 m',[4.7,2.25,12.5]);         // tinggi (diupdate saat slider berubah)
const dimHeightLine = dimGroup.children[dimGroup.children.length-3];

/* ============ BANGUN PAGAR ============ */
// Sisi panel (gerbang menempati x 0,25..3,75 di sisi depan z=+12,5)
const RUNS = [
  {a:[-4,12.5],  b:[0.25,12.5]},   // depan kiri gerbang
  {a:[-4,-12.5], b:[4,-12.5]},     // belakang
  {a:[-4,-12.5], b:[-4,12.5]},     // kiri
  {a:[4,-12.5],  b:[4,12.5]},      // kanan
];
const GATE = {x0:0.25, x1:3.75, z:12.5};
let fenceGroup=null, gateMesh=null, gateOpen=false, gateX=0, stats=null;
const layerGroups={};

function buildFence(H){
  if(fenceGroup){ scene.remove(fenceGroup); fenceGroup.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); }
  fenceGroup=new THREE.Group(); scene.add(fenceGroup);
  ['found','cor','panel','mesh','coping'].forEach(k=>{ layerGroups[k]=new THREE.Group(); fenceGroup.add(layerGroups[k]); });

  const colPos=new Map(); // kunci "x,z" -> [x,z]
  const addCol=(x,z)=>colPos.set(x.toFixed(2)+','+z.toFixed(2),[x,z]);
  const panels=[]; // {cx,cz,len,rotY}
  let wallLen=0;

  RUNS.forEach(r=>{
    const dx=r.b[0]-r.a[0], dz=r.b[1]-r.a[1];
    const len=Math.hypot(dx,dz); wallLen+=len;
    const rotY=Math.atan2(dx,dz)+Math.PI/2; // rotasi panel agar searah sisi
    const nSeg=Math.max(1,Math.round(len/2.8));
    const seg=len/nSeg;
    // pondasi + sloof menerus per sisi
    const cx=(r.a[0]+r.b[0])/2, cz=(r.a[1]+r.b[1])/2;
    const f=box(len,0.45,0.5,M.found,cx,-0.225,cz,layerGroups.found); f.rotation.y=rotY;
    const s=box(len,0.2,0.15,M.cor,cx,0.1,cz,layerGroups.cor); s.rotation.y=rotY;
    for(let i=0;i<=nSeg;i++){
      const t=i/nSeg, x=r.a[0]+dx*t, z=r.a[1]+dz*t; addCol(x,z);
      if(i<nSeg){
        const px=r.a[0]+dx*(i+0.5)/nSeg, pz=r.a[1]+dz*(i+0.5)/nSeg;
        panels.push({cx:px,cz:pz,len:seg,rotY});
      }
    }
  });
  // ambang cor di bawah gerbang + rel geser
  box(GATE.x1-GATE.x0,0.12,0.4,M.corDark,(GATE.x0+GATE.x1)/2,0.06,GATE.z,layerGroups.cor);
  const rail=box(GATE.x1-GATE.x0+2.6,0.05,0.08,M.steel,(GATE.x0+GATE.x1)/2-0.6,0.145,GATE.z,layerGroups.cor);

  // kolom praktis 15x15
  colPos.forEach(([x,z])=>{ box(0.15,H,0.15,M.cor,x,H/2,z,layerGroups.cor); });
  // tiang gerbang 20x20 + lampu pagar
  [GATE.x0,GATE.x1].forEach(x=>{
    box(0.2,H+0.15,0.2,M.corDark,x,(H+0.15)/2,GATE.z,layerGroups.cor);
    box(0.3,0.06,0.3,M.corDark,x,H+0.18,GATE.z,layerGroups.cor);
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(0.075,10,8),M.lamp);
    lamp.position.set(x,H+0.3,GATE.z); lamp.castShadow=true; layerGroups.cor.add(lamp);
  });

  // panel geotekstil + kawat ram + topi
  const panelH = H-0.2-0.1;
  panels.forEach(p=>{
    const w=p.len-0.15;
    const m=box(w,panelH,0.03,M.panel,p.cx,0.2+panelH/2,p.cz,layerGroups.panel); m.rotation.y=p.rotY;
    // grid kawat ram di kedua muka panel
    const pts=[];
    for(let gx=-w/2;gx<=w/2+0.001;gx+=0.25){ pts.push(new THREE.Vector3(gx,-panelH/2,0),new THREE.Vector3(gx,panelH/2,0)); }
    for(let gy=-panelH/2;gy<=panelH/2+0.001;gy+=0.25){ pts.push(new THREE.Vector3(-w/2,gy,0),new THREE.Vector3(w/2,gy,0)); }
    [-0.021,0.021].forEach(off=>{
      const lg=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),M.mesh);
      lg.position.set(p.cx,0.2+panelH/2,p.cz); lg.rotation.y=p.rotY;
      lg.translateZ(off); layerGroups.mesh.add(lg);
    });
    const cp=box(w+0.15,0.08,0.24,M.corDark,p.cx,H-0.04,p.cz,layerGroups.coping); cp.rotation.y=p.rotY;
  });

  // gerbang geser rangka baja + kawat ram
  gateMesh=new THREE.Group();
  const gw=GATE.x1-GATE.x0, gh=H-0.25;
  const frame=new THREE.Group();
  box(gw,0.06,0.05,M.steel,0,gh/2,0,frame); box(gw,0.06,0.05,M.steel,0,-gh/2,0,frame);
  box(0.06,gh,0.05,M.steel,-gw/2+0.03,0,0,frame); box(0.06,gh,0.05,M.steel,gw/2-0.03,0,0,frame);
  box(0.05,gh,0.04,M.steel,0,0,0,frame);
  const infill=new THREE.Mesh(new THREE.PlaneGeometry(gw-0.1,gh-0.1),
    new THREE.MeshStandardMaterial({map:texFabric,color:0x8fa8bd,roughness:.6,metalness:.3,side:THREE.DoubleSide,transparent:true,opacity:.92}));
  infill.castShadow=true; frame.add(infill);
  gateMesh.add(frame);
  gateMesh.position.set((GATE.x0+GATE.x1)/2, 0.2+gh/2, GATE.z+0.09);
  fenceGroup.add(gateMesh);
  gateX=0;

  /* ===== hitungan bahan ===== */
  const nKol=colPos.size;
  const panelArea=panels.reduce((s,p)=>s+(p.len-0.15)*panelH,0);
  const volCorSloof=wallLen*0.15*0.2 + (GATE.x1-GATE.x0)*0.4*0.12;
  const volCorKol=nKol*0.15*0.15*H + 2*0.2*0.2*(H+0.15);
  const volCor=volCorSloof+volCorKol;
  const volPanelMortar=panelArea*0.03*1.1;
  const volFound=wallLen*0.16; // penampang trapesium rata-rata 0,16 m2
  // beton 1:2:3 per m3: semen 371 kg, pasir 0,44 m3, split 0,66 m3
  // mortar panel 1:2 per m3: semen 620 kg, pasir 0,86 m3
  // pasangan pondasi batu 1:4 per m3: semen 110 kg, pasir 0.5 m3
  const semenKg = volCor*371 + volPanelMortar*620 + volFound*110;
  const pasirM3 = volCor*0.44 + volPanelMortar*0.86 + volFound*0.5;
  const splitM3 = volCor*0.66;
  const geoM2 = panelArea*2*1.1;
  const ramM2 = panelArea*1.1;
  const besiM = wallLen*4 + nKol*(4*H) + wallLen/0.2*0.6 + nKol*(H/0.15)*0.5;
  stats={H,wallLen,nKol,nPanel:panels.length,panelArea,volCor,volFound,geoM2,ramM2,
    semenSak:semenKg/50, semenKg, pasirM3, splitM3, batuM3:volFound*0.75, besiBtg:besiM/12};
  renderStats(); renderRab();
  applyLayers();
}

function rp(n){ return 'Rp'+Math.round(n).toLocaleString('id-ID'); }
function renderStats(){
  document.getElementById('stats').innerHTML =
    `Panjang pagar tembok: <b>${stats.wallLen.toFixed(1)} m</b> (+ gerbang 3,5 m)<br>`+
    `Kolom cor: <b>${stats.nKol} buah</b> • Panel: <b>${stats.nPanel} bidang</b><br>`+
    `Luas panel: <b>${stats.panelArea.toFixed(1)} m²</b><br>`+
    `Geotekstil (2 lapis): <b>${stats.geoM2.toFixed(0)} m²</b><br>`+
    `Kawat ram: <b>${stats.ramM2.toFixed(0)} m²</b><br>`+
    `Semen total: <b>${Math.ceil(stats.semenSak)} sak</b> (50 kg)<br>`+
    `Pasir: <b>${stats.pasirM3.toFixed(1)} m³</b> • Split: <b>${stats.splitM3.toFixed(1)} m³</b><br>`+
    `Batu pondasi: <b>${stats.batuM3.toFixed(1)} m³</b> • Besi: <b>${Math.ceil(stats.besiBtg)} batang</b>`;
}
function renderRab(){
  const items=[
    ['Kain geotekstil non-woven 300 gr', stats.geoM2, 'm²', 13000],
    ['Semen 50 kg (cor + panel + pondasi)', Math.ceil(stats.semenSak), 'sak', 68000],
    ['Pasir (cor + plester + pasangan)', stats.pasirM3, 'm³', 280000],
    ['Split / kerikil cor', stats.splitM3, 'm³', 320000],
    ['Batu belah pondasi', stats.batuM3, 'm³', 280000],
    ['Kawat ram / kawat ayam galvanis', stats.ramM2, 'm²', 18000],
    ['Besi beton Ø10 + Ø6 (rata-rata)', Math.ceil(stats.besiBtg), 'batang', 55000],
    ['Gerbang geser besi 3,5 m (jadi)', 1, 'unit', 4500000],
    ['Cat luar anti-UV + acian penutup', stats.panelArea, 'm²', 25000],
    ['Bekisting, paku, kawat bendrat, dll', 1, 'lot', 1500000],
  ];
  let sub=0, rows='';
  items.forEach(it=>{
    const tot=it[1]*it[3]; sub+=tot;
    rows+=`<tr><td>${it[0]}</td><td class="r">${(Math.round(it[1]*10)/10).toLocaleString('id-ID')} ${it[2]}</td><td class="r">${rp(it[3])}</td><td class="r">${rp(tot)}</td></tr>`;
  });
  const cad=sub*0.05;
  rows+=`<tr><td colspan="3">Subtotal bahan</td><td class="r">${rp(sub)}</td></tr>`;
  rows+=`<tr><td colspan="3">Cadangan 5%</td><td class="r">${rp(cad)}</td></tr>`;
  rows+=`<tr class="tot"><td colspan="3">TOTAL BAHAN (± per meter lari: ${rp((sub+cad)/66)})</td><td class="r">${rp(sub+cad)}</td></tr>`;
  document.getElementById('rabTable').innerHTML =
    `<tr><th>Item</th><th class="r">Volume</th><th class="r">Harga satuan</th><th class="r">Jumlah</th></tr>`+rows;
}

/* ============ UI ============ */
function applyLayers(){
  if(!fenceGroup) return;
  layerGroups.found.visible=document.getElementById('tFound').checked;
  layerGroups.cor.visible=document.getElementById('tCor').checked;
  layerGroups.panel.visible=document.getElementById('tPanel').checked;
  layerGroups.mesh.visible=document.getElementById('tMesh').checked;
  layerGroups.coping.visible=document.getElementById('tCoping').checked;
  dimGroup.visible=document.getElementById('tDim').checked;
  envGroup.visible=document.getElementById('tEnv').checked;
}
['tFound','tCor','tPanel','tMesh','tCoping','tDim','tEnv'].forEach(id=>
  document.getElementById(id).addEventListener('change',applyLayers));

const views={ sudut:[17,13,26], depan:[0,3,32], samping:[30,4,0], atas:[0,38,0.01] };
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{
  const v=views[b.dataset.view]; camera.position.set(...v); controls.target.set(0,0.8,0);
}));
document.getElementById('btnGate').addEventListener('click',()=>{ gateOpen=!gateOpen; });
document.getElementById('btnRab').addEventListener('click',()=>document.getElementById('rabModal').classList.add('open'));
document.getElementById('btnCloseRab').addEventListener('click',()=>document.getElementById('rabModal').classList.remove('open'));
document.getElementById('rabModal').addEventListener('click',e=>{ if(e.target.id==='rabModal') e.target.classList.remove('open'); });
document.getElementById('hSlider').addEventListener('input',e=>{
  if(window.__prosesActive && window.__stopProses) window.__stopProses();
  const H=parseFloat(e.target.value);
  document.getElementById('hVal').textContent=H.toFixed(1).replace('.',',')+' m';
  buildFence(H);
});

buildFence(1.8);
window.__pagarReady=true;

/* ============ MODE PLAY: PROSES PEMBUATAN KELILING ============ */
const PW1=makeWorker(scene,0xd9534f,0x2b3a67), PW2=makeWorker(scene,0x2e7d5b,0x4a3728);
PW1.g.position.set(-2,0,14); PW2.g.position.set(2,0,14);
PW1.g.visible=false; PW2.g.visible=false;
PW1.target.set(0,0,14); PW2.target.set(0,0,14);
const pWorkers=[PW1,PW2];
const setToolP=setTool;
const PDUR=8, PSTAGES=[
 {t:'Tahap 1 — Persiapan & Gali Pondasi', d:'Pekerja mengukur dan menggali pondasi menerus keliling tanah: lebar 50 cm, dalam 45 cm.', a1:'dig', a2:'dig', tool1:'shovel', tool2:'shovel'},
 {t:'Tahap 2 — Pasang Batu Pondasi', d:'Batu belah disusun keliling pakai adukan 1 semen : 4 pasir.', a1:'lift', a2:'trowel', tool1:null, tool2:'trowel'},
 {t:'Tahap 3 — Sloof & Kolom Cor', d:'Sloof dan kolom dicor 1 semen : 2 pasir : 3 split, air ±½ dari semen. Tulangannya besi Ø10 + begel Ø6.', a1:'hold', a2:'pour', tool1:null, tool2:'bucket'},
 {t:'Tahap 4 — Bentang Kawat Ram', d:'Kawat ram galvanis dibentangkan antar kolom dan diikat — ini tulangan panelnya.', a1:'staple', a2:'hold', tool1:'hammer', tool2:null},
 {t:'Tahap 5 — Tempel Panel Kain–Semen', d:'Kain geotekstil dicelup adonan 1 semen : 2 pasir, ditempel di kedua sisi kawat ram, ditekan rata.', a1:'press', a2:'hold', tool1:null, tool2:null},
 {t:'Tahap 6 — Balok Atas, Topi & Gerbang — Selesai! 🎉', d:'Topi pagar dipasang, gerbang geser terpasang. Pagar keliling 25 × 8 m jadi — tinggal plester luar + cat anti-UV.', a1:'thumbsup', a2:'thumbsup', tool1:null, tool2:null},
];
const PTOTAL=PDUR*PSTAGES.length;
let pActive=false, pT=0, pStage=-1;
const pClock=new THREE.Clock();
const _fv=new THREE.Vector3();
function revealG(group,frac){
  if(!group) return; group.visible=true;
  const n=group.children.length, k=Math.ceil(frac*n);
  group.children.forEach((c,i)=>c.visible=i<k);
}
function hideG(group){ if(!group) return; group.visible=true; group.children.forEach(c=>c.visible=false); }
function fullG(group){ revealG(group,1); }
function frontPos(group){
  if(!group) return null;
  for(let i=group.children.length-1;i>=0;i--){
    if(group.children[i].visible){ group.children[i].getWorldPosition(_fv); return _fv; }
  }
  return null;
}
function applyPStage(idx,p){
  const G=layerGroups;
  if(idx===0){ hideG(G.found); hideG(G.cor); hideG(G.mesh); hideG(G.panel); hideG(G.coping); if(gateMesh) gateMesh.visible=false;
    PW1.target.set(-3+6*p,0,13.6); PW1.face=Math.PI;
    PW2.target.set(-4.9,0,11-18*p); PW2.face=Math.PI/2; return; }
  if(idx===1){ revealG(G.found,easeF(p)); hideG(G.cor); hideG(G.mesh); hideG(G.panel); hideG(G.coping); }
  if(idx===2){ fullG(G.found); revealG(G.cor,easeF(p)); hideG(G.mesh); hideG(G.panel); hideG(G.coping); }
  if(idx===3){ fullG(G.found); fullG(G.cor); revealG(G.mesh,easeF(p)); hideG(G.panel); hideG(G.coping); }
  if(idx===4){ fullG(G.found); fullG(G.cor); fullG(G.mesh); revealG(G.panel,easeF(p)); hideG(G.coping); }
  if(idx===5){ fullG(G.found); fullG(G.cor); fullG(G.mesh); fullG(G.panel); revealG(G.coping,segF(p,0,0.6));
    if(gateMesh) gateMesh.visible=p>0.45;
    PW1.target.set(-0.9,0,13.9); PW1.face=0; PW2.target.set(1.2,0,13.9); PW2.face=0; return; }
  const grp=[null,G.found,G.cor,G.mesh,G.panel][idx];
  const f=frontPos(grp);
  if(f){
    const out=new THREE.Vector3(f.x,0,f.z);
    if(out.lengthSq()<0.1) out.set(0,0,1); out.normalize();
    const tan=new THREE.Vector3(-out.z,0,out.x);
    PW1.target.copy(f).addScaledVector(out,0.95).addScaledVector(tan,-0.85); PW1.target.y=0;
    PW2.target.copy(f).addScaledVector(out,0.95).addScaledVector(tan,0.85); PW2.target.y=0;
    PW1.face=Math.atan2(f.x-PW1.target.x, f.z-PW1.target.z);
    PW2.face=Math.atan2(f.x-PW2.target.x, f.z-PW2.target.z);
  }
}
function easeF(v){ v=Math.max(0,Math.min(1,v)); return v*v*(3-2*v); }
function segF(v,a,b){ return Math.max(0,Math.min(1,(v-a)/(b-a))); }
function onPStage(idx){
  const s=PSTAGES[idx];
  document.getElementById('pStageTitle').textContent=s.t;
  document.getElementById('pStageDesc').textContent=s.d;
  PW1.action=s.a1; PW2.action=s.a2; setToolP(PW1,s.tool1); setToolP(PW2,s.tool2);
}
function startProses(){
  pActive=true; window.__prosesActive=true; pT=0; pStage=-1;
  document.getElementById('playOverlay').style.display='none';
  document.getElementById('prosesUI').style.display='block';
  pWorkers.forEach(w=>w.g.visible=true);
  dirtP.reset();
  gateOpen=false;
  camera.position.set(17,13,26); controls.target.set(0,0.8,0);
}
function stopProses(){
  pActive=false; window.__prosesActive=false;
  document.getElementById('playOverlay').style.display='block';
  document.getElementById('prosesUI').style.display='none';
  pWorkers.forEach(w=>w.g.visible=false);
  dirtP.reset();
  Object.values(layerGroups).forEach(gr=>{ if(gr) gr.children.forEach(c=>c.visible=true); });
  if(gateMesh) gateMesh.visible=true;
  applyLayers();
}
const dirtP=makeDirt(scene,{patchY:0.03,patchCount:60});
window.__stopProses=stopProses;
document.getElementById('btnPlayProses').addEventListener('click',startProses);
document.getElementById('btnStopProses').addEventListener('click',stopProses);
window.__prosesTick=function(){
  const dt=Math.min(pClock.getDelta(),0.05), t=pClock.elapsedTime;
  if(!pActive) return;
  pT=(pT+dt)%PTOTAL;
  const idx=Math.floor(pT/PDUR), p=(pT%PDUR)/PDUR;
  if(idx!==pStage){ pStage=idx; onPStage(idx); }
  applyPStage(idx,p);
  document.getElementById('pBar').style.width=(pT/PTOTAL*100)+'%';
  pWorkers.forEach(w=>{
    const k=1-Math.exp(-3.2*dt);
    w.g.position.lerp(w.target,k);
    let da=w.face-w.g.rotation.y;
    while(da>Math.PI) da-=Math.PI*2; while(da<-Math.PI) da+=Math.PI*2;
    w.g.rotation.y+=da*k;
    pose(w,t);
  });
  dirtP.update(dt,t,pWorkers);
};

/* ============ LOOP ============ */
function animate(){
  requestAnimationFrame(animate);
  if(window.__prosesTick) window.__prosesTick();
  if(gateMesh && !window.__prosesActive){
    const target=gateOpen?-(GATE.x1-GATE.x0-0.3):0;
    gateX += (target-gateX)*0.06;
    gateMesh.position.x=(GATE.x0+GATE.x1)/2 + gateX;
  }
  controls.update();
  renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
