
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { box, cyl, ramGrid, setDefaultScene } from './common.js';

setTimeout(()=>{ if(!window.__kerangkaReady) document.getElementById('fallback').style.display='flex'; }, 9000);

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
camera.position.set(4.6,2.6,5.2);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.set(0,0.9,0); controls.enableDamping=true;
controls.maxPolarAngle=Math.PI*0.52;

scene.add(new THREE.HemisphereLight(0xdff2ff,0x5d7a4a,0.95));
const sun=new THREE.DirectionalLight(0xfff3d6,1.6);
sun.position.set(10,16,8); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-20; sun.shadow.camera.right=20;
sun.shadow.camera.top=20; sun.shadow.camera.bottom=-20; sun.shadow.camera.far=60;
scene.add(sun);

/* ---- material ---- */
const concMat =new THREE.MeshStandardMaterial({color:0xc9c9c2,roughness:.9,transparent:true,opacity:.32});
const concSolid=new THREE.MeshStandardMaterial({color:0xbdbdb4,roughness:.9});
const stoneMat=new THREE.MeshStandardMaterial({color:0x7d7468,roughness:1});
const rebarMat=new THREE.MeshStandardMaterial({color:0xb3542e,roughness:.5,metalness:.65});
const begelMat=new THREE.MeshStandardMaterial({color:0x8a8f96,roughness:.45,metalness:.7});
const ramMat  =new THREE.LineBasicMaterial({color:0x2e3944});
const fabricMat=new THREE.MeshStandardMaterial({color:0xd8d2c2,roughness:.85,side:THREE.DoubleSide});
const fabricMat2=new THREE.MeshStandardMaterial({color:0xcac2ae,roughness:.85,side:THREE.DoubleSide});
const steelMat=new THREE.MeshStandardMaterial({color:0x2f3b46,roughness:.45,metalness:.7});
const groundMat=new THREE.MeshStandardMaterial({color:0x77a356,roughness:1});
const soilMat=new THREE.MeshStandardMaterial({color:0x8a6f4d,roughness:1});

function makeLabel(text,scale=1){
  const c=document.createElement('canvas'); c.width=640; c.height=128;
  const g=c.getContext('2d');
  g.fillStyle='rgba(10,25,40,.9)'; g.beginPath(); g.roundRect(6,14,628,100,26); g.fill();
  g.strokeStyle='#ffd166'; g.lineWidth=5; g.stroke();
  g.fillStyle='#fff'; g.font='bold 47px Segoe UI, sans-serif';
  g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,320,66);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));
  sp.scale.set(3.1*scale,0.62*scale,1); sp.renderOrder=99; return sp;
}
function labelAt(parent,text,x,y,z,scale=1){
  const lb=makeLabel(text,scale); lb.position.set(x,y,z); parent.add(lb); return lb;
}
/* ring begel persegi dari 4 silinder tipis; w,d = ukuran luar ring, di bidang XZ pada ketinggian y */
function begel(parent,x,y,z,w,d,r=0.006,mat=begelMat){
  const g=new THREE.Group();
  cyl(r,d,mat,-w/2,0,0,g,'z'); cyl(r,d,mat,w/2,0,0,g,'z');
  cyl(r,w,mat,0,0,-d/2,g,'x'); cyl(r,w,mat,0,0,d/2,g,'x');
  g.position.set(x,y,z); parent.add(g); return g;
}
/* grid kawat ram: bidang lebar w tinggi h, lubang s */
/* ================= DETAIL 1 BIDANG ================= */
const detailGroup=new THREE.Group(); scene.add(detailGroup);
const dRebar=new THREE.Group(), dRam=new THREE.Group(), dLabels=new THREE.Group(), dLayers=new THREE.Group();
detailGroup.add(dRebar,dRam,dLabels,dLayers);
const BAY=2.8, COLX=BAY/2;
{
  const grass=new THREE.Mesh(new THREE.PlaneGeometry(60,60),groundMat);
  grass.rotation.x=-Math.PI/2; grass.position.y=-0.46; grass.receiveShadow=true; detailGroup.add(grass);
  const soil=box(7,0.03,3.4,soilMat,0,-0.015,0,detailGroup);
  // pondasi batu menerus (tertanam, permukaan tanah di y=0)
  box(BAY+0.6,0.45,0.5,stoneMat,0,-0.225,0,detailGroup);
  labelAt(dLabels,'Pondasi batu — tertanam 45 cm',-2.9,-0.22,0,0.72);
  // sloof 15x20
  box(BAY+0.6,0.2,0.15,concMat,0,0.1,0,detailGroup);
  labelAt(dLabels,'Sloof cor 15×20 — 1:2:3',-2.9,0.32,0,0.72);
  // tulangan sloof: 4 besi memanjang + begel tiap 20 cm
  [-0.045,0.045].forEach(dz=>[-0.05,0.05].forEach(dy=>{
    cyl(0.011,BAY+0.5,rebarMat,0,0.1+dy,dz,dRebar,'x');
  }));
  for(let x=-BAY/2+0.1;x<=BAY/2-0.05;x+=0.2){
    const b=begel(dRebar,x,0.1,0,0.17,0.1,0.005); b.rotation.z=Math.PI/2;
  }
  // kolom 15x15 di kedua ujung + tulangannya
  [-COLX,COLX].forEach(cx=>{
    box(0.15,1.8,0.15,concMat,cx,0.9,0,detailGroup);
    [-0.04,0.04].forEach(dx=>[-0.04,0.04].forEach(dz=>{
      cyl(0.011,2.05,rebarMat,cx+dx,0.78,dz,dRebar,'y'); // stek masuk pondasi s/d balok atas
    }));
    for(let y=0.12;y<=1.66;y+=0.15) begel(dRebar,cx,y,0,0.105,0.105,0.005);
    // stek / kawat pengikat panel ke kolom
    [0.5,0.9,1.3].forEach(y=>{
      cyl(0.005,0.16,rebarMat,cx+(cx<0?0.13:-0.13),y,0,dRebar,'x');
    });
  });
  labelAt(dLabels,'Kolom cor 15×15',-2.55,1.2,0,0.72);
  labelAt(dLabels,'Besi Ø10 — 4 batang',-1.4,2.12,0,0.72);
  labelAt(dLabels,'Begel Ø6 tiap 15 cm',0.55,0.42,0.55,0.66);
  // balok atas 12x15 (pengikat ujung kolom)
  box(BAY+0.6,0.15,0.12,concMat,0,1.625,0,detailGroup);
  [-0.03,0.03].forEach(dz=>[-0.04,0.04].forEach(dy=>{
    cyl(0.011,BAY+0.5,rebarMat,0,1.625+dy,dz,dRebar,'x');
  }));
  for(let x=-BAY/2+0.1;x<=BAY/2-0.05;x+=0.2){
    const b=begel(dRebar,x,1.625,0,0.12,0.08,0.005); b.rotation.z=Math.PI/2;
  }
  labelAt(dLabels,'Balok atas cor 12×15',2.75,1.66,0,0.72);
  // topi pagar
  box(BAY+0.7,0.1,0.26,new THREE.MeshStandardMaterial({color:0x8f8f88,roughness:.9}),0,1.75,0,detailGroup);
  labelAt(dLabels,'Topi pagar',2.75,1.98,0,0.66);
  // garis ukuran tinggi total
  const dg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(2.15,0,0),new THREE.Vector3(2.15,1.8,0)]);
  const dl=new THREE.Line(dg,new THREE.LineDashedMaterial({color:0xff5533,dashSize:.12,gapSize:.08}));
  dl.computeLineDistances(); dLabels.add(dl);
  labelAt(dLabels,'TINGGI TOTAL 1,8 m',2.15,2.14,0,0.8);
}
/* lapisan panel (bisa di-ledakkan) */
const PANEL_W=BAY-0.15, PANEL_H=1.35, PANEL_Y=0.2+PANEL_H/2;
const layerLuar=new THREE.Group(), layerDalam=new THREE.Group();
{
  const luar=box(PANEL_W,PANEL_H,0.012,fabricMat,0,0,0,layerLuar);
  const lb1=makeLabel('Kain geotekstil + semen — LUAR',0.62); lb1.position.set(0,PANEL_H/2+0.22,0); layerLuar.add(lb1);
  layerLuar.position.set(0,PANEL_Y,0.012); dLayers.add(layerLuar);
  const ram=ramGrid(PANEL_W,PANEL_H,0.125); ram.position.set(0,PANEL_Y,0); dRam.add(ram);
  const lb2=makeLabel('KAWAT RAM — tulangan panel',0.62); lb2.position.set(0,PANEL_Y-PANEL_H/2-0.24,0.02); dLabels.add(lb2);
  const dalam=box(PANEL_W,PANEL_H,0.012,fabricMat2,0,0,0,layerDalam);
  const lb3=makeLabel('Kain geotekstil + semen — DALAM',0.62); lb3.position.set(0,-PANEL_H/2-0.22,0); layerDalam.add(lb3);
  layerDalam.position.set(0,PANEL_Y,-0.012); dLayers.add(layerDalam);
}
function applyExplode(){
  const e=parseInt(document.getElementById('expSlider').value)/100;
  document.getElementById('expVal').textContent=document.getElementById('expSlider').value+'%';
  layerLuar.position.z=0.012+e*0.6;
  layerDalam.position.z=-0.012-e*0.6;
}
document.getElementById('expSlider').addEventListener('input',applyExplode);

/* ================= KERANGKA KELILING 25 × 8 ================= */
const perimGroup=new THREE.Group(); perimGroup.visible=false; scene.add(perimGroup);
const pRebar=new THREE.Group(), pRam=new THREE.Group(), pLabels=new THREE.Group();
perimGroup.add(pRebar,pRam,pLabels);
{
  const grass=new THREE.Mesh(new THREE.PlaneGeometry(220,220),groundMat);
  grass.rotation.x=-Math.PI/2; grass.position.y=-0.46; grass.receiveShadow=true; perimGroup.add(grass);
  const soil=new THREE.Mesh(new THREE.PlaneGeometry(8,25),soilMat);
  soil.rotation.x=-Math.PI/2; soil.position.y=-0.44; soil.receiveShadow=true; perimGroup.add(soil);
  const road=box(60,0.02,6,new THREE.MeshStandardMaterial({color:0x3a3f45,roughness:1}),0,-0.45,17.6,perimGroup,false);
  const RUNS=[
    {a:[-4,12.5],b:[0.25,12.5]},{a:[-4,-12.5],b:[4,-12.5]},
    {a:[-4,-12.5],b:[-4,12.5]},{a:[4,-12.5],b:[4,12.5]},
  ];
  const colSet=new Map();
  RUNS.forEach(r=>{
    const dx=r.b[0]-r.a[0], dz=r.b[1]-r.a[1], len=Math.hypot(dx,dz);
    const rotY=Math.atan2(dx,dz)+Math.PI/2, cx=(r.a[0]+r.b[0])/2, cz=(r.a[1]+r.b[1])/2;
    const f=box(len,0.45,0.5,stoneMat,cx,-0.225,cz,perimGroup); f.rotation.y=rotY;
    const s=box(len,0.2,0.15,concSolid,cx,0.1,cz,perimGroup); s.rotation.y=rotY;
    const bk=box(len,0.15,0.12,concSolid,cx,1.625,cz,perimGroup); bk.rotation.y=rotY;
    // tulangan sloof sederhana: 4 batang memanjang (kotak tipis)
    [-0.04,0.04].forEach(dz2=>[-0.05,0.05].forEach(dy=>{
      const b=box(len,0.018,0.018,rebarMat,cx,0.1+dy,cz,pRebar); b.rotation.y=rotY; b.translateZ(dz2);
    }));
    const nSeg=Math.max(1,Math.round(len/2.8)), seg=len/nSeg;
    for(let i=0;i<=nSeg;i++){
      const t=i/nSeg, x=r.a[0]+dx*t, z=r.a[1]+dz*t;
      colSet.set(x.toFixed(2)+','+z.toFixed(2),[x,z]);
      if(i<nSeg){
        const px=r.a[0]+dx*(i+0.5)/nSeg, pz=r.a[1]+dz*(i+0.5)/nSeg;
        const ram=ramGrid(seg-0.15,1.35,0.3);
        ram.position.set(px,0.875,pz); ram.rotation.y=rotY; pRam.add(ram);
      }
    }
  });
  colSet.forEach(([x,z])=>{
    box(0.15,1.8,0.15,concSolid,x,0.9,z,perimGroup);
    [-0.04,0.04].forEach(dx=>[-0.04,0.04].forEach(dz=>cyl(0.01,1.8,rebarMat,x+dx,0.9,z+dz,pRebar,'y')));
    box(0.24,0.1,0.26,new THREE.MeshStandardMaterial({color:0x8f8f88,roughness:.9}),x,1.75,z,perimGroup);
  });
  // tiang gerbang
  [0.25,3.75].forEach(x=>box(0.2,1.95,0.2,concSolid,x,0.975,12.5,perimGroup));
  labelAt(pLabels,'Depan 8 m — gerbang 3,5 m',0,2.6,12.5,0.9);
  labelAt(pLabels,'Sisi 25 m',-5.2,1.2,0,0.9);
  labelAt(pLabels,'Tinggi 1,8 m',4.9,2.2,12.5,0.85);
}

/* ================= UI ================= */
function applyToggles(){
  const xray=document.getElementById('tXray').checked;
  concMat.opacity=xray?0.32:1.0; concMat.depthWrite=!xray; concMat.needsUpdate=true;
  const rb=document.getElementById('tRebar').checked;
  dRebar.visible=rb; pRebar.visible=rb;
  const rm=document.getElementById('tRam').checked;
  dRam.visible=rm; pRam.visible=rm;
  dLayers.visible=document.getElementById('tLayers').checked;
  const lb=document.getElementById('tLabel').checked;
  dLabels.visible=lb; pLabels.visible=lb;
  [layerLuar,layerDalam].forEach(g=>g.children.forEach(o=>{ if(o.isSprite) o.visible=lb; }));
}
['tRebar','tXray','tRam','tLayers','tLabel'].forEach(id=>
  document.getElementById(id).addEventListener('change',applyToggles));
function setMode(detail){
  detailGroup.visible=detail; perimGroup.visible=!detail;
  if(detail){ camera.position.set(4.6,2.6,5.2); controls.target.set(0,0.9,0); }
  else{ camera.position.set(17,13,27); controls.target.set(0,0.8,0); }
}
document.getElementById('btnDetail').addEventListener('click',()=>setMode(true));
document.getElementById('btnKeliling').addEventListener('click',()=>setMode(false));
applyExplode(); applyToggles();
window.__kerangkaReady=true;

function animate(){
  requestAnimationFrame(animate);
  controls.update(); renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
