/* common.js — dipakai bersama index / kerangka / proses:
   material standar, helper mesh 3D, label melayang, fungsi easing. */
import * as THREE from 'three';

export const MAT={
  conc:  new THREE.MeshStandardMaterial({color:0xc9c9c2,roughness:.9}),
  concD: new THREE.MeshStandardMaterial({color:0x8f8f88,roughness:.9}),
  stone: new THREE.MeshStandardMaterial({color:0x7d7468,roughness:1}),
  soil:  new THREE.MeshStandardMaterial({color:0x8a6f4d,roughness:1}),
  soilD: new THREE.MeshStandardMaterial({color:0x5f4630,roughness:1}),
  grass: new THREE.MeshStandardMaterial({color:0x77a356,roughness:1}),
  rebar: new THREE.MeshStandardMaterial({color:0xb3542e,roughness:.5,metalness:.65}),
  begel: new THREE.MeshStandardMaterial({color:0x8a8f96,roughness:.45,metalness:.7}),
  ram:   new THREE.LineBasicMaterial({color:0x2e3944}),
  fabric:new THREE.MeshStandardMaterial({color:0xd8d2c2,roughness:.85,side:THREE.DoubleSide}),
  plaster:new THREE.MeshStandardMaterial({color:0xb9beb9,roughness:.95,side:THREE.DoubleSide}),
  paint: new THREE.MeshStandardMaterial({color:0xdfe9f2,roughness:.6,side:THREE.DoubleSide}),
  wood:  new THREE.MeshStandardMaterial({color:0xb08954,roughness:.9}),
  steel: new THREE.MeshStandardMaterial({color:0x2f3b46,roughness:.45,metalness:.7}),
  bucket:new THREE.MeshStandardMaterial({color:0x35608a,roughness:.6}),
  helmet:new THREE.MeshStandardMaterial({color:0xffc61a,roughness:.5}),
  water: new THREE.MeshStandardMaterial({color:0x3f8fd2,roughness:.15,transparent:true,opacity:.75}),
  sand:  new THREE.MeshStandardMaterial({color:0xd6bd8a,roughness:1}),
  cement:new THREE.MeshStandardMaterial({color:0xb9b9b4,roughness:1}),
  split: new THREE.MeshStandardMaterial({color:0x777777,roughness:1}),
  drymix:new THREE.MeshStandardMaterial({color:0xc4b299,roughness:1}),
  wetmix:new THREE.MeshStandardMaterial({color:0x6f6f6c,roughness:.55}),
  sack:  new THREE.MeshStandardMaterial({color:0xe4ddc8,roughness:.9}),
};

let defaultScene=null;
export function setDefaultScene(s){ defaultScene=s; }
export function box(w,h,d,mat,x,y,z,parent,shadow=true){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);
  if(shadow){ m.castShadow=true; m.receiveShadow=true; }
  (parent||defaultScene).add(m); return m;
}
export function cyl(r,h,mat,x,y,z,parent,axis='y',r2){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r2!==undefined?r2:r,r,h,12),mat);
  if(axis==='x') m.rotation.z=Math.PI/2;
  if(axis==='z') m.rotation.x=Math.PI/2;
  m.position.set(x,y,z); m.castShadow=true; (parent||defaultScene).add(m); return m;
}
export function ramGrid(w,h,s=0.125){
  const pts=[];
  for(let x=-w/2;x<=w/2+0.001;x+=s){ pts.push(new THREE.Vector3(x,-h/2,0),new THREE.Vector3(x,h/2,0)); }
  for(let y=-h/2;y<=h/2+0.001;y+=s){ pts.push(new THREE.Vector3(-w/2,y,0),new THREE.Vector3(w/2,y,0)); }
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),MAT.ram);
}
/* mesh yang tumbuh dari bawah (skala Y berpusat di alas) */
export function growBox(w,h,d,mat,x,yBase,z,parent){
  const geo=new THREE.BoxGeometry(w,h,d); geo.translate(0,h/2,0);
  const m=new THREE.Mesh(geo,mat);
  m.position.set(x,yBase,z); m.castShadow=true; m.receiveShadow=true;
  (parent||defaultScene).add(m); return m;
}
/* mesh yang tumbuh dari kiri */
export function growBoxL(w,h,d,mat,xLeft,y,z,parent){
  const geo=new THREE.BoxGeometry(w,h,d); geo.translate(w/2,0,0);
  const m=new THREE.Mesh(geo,mat);
  m.position.set(xLeft,y,z); m.castShadow=true; m.receiveShadow=true;
  (parent||defaultScene).add(m); return m;
}
export function makeTag(scene,text,scale=1,color='#ffd166'){
  const c=document.createElement('canvas'); c.width=512; c.height=112;
  const x=c.getContext('2d');
  x.fillStyle='rgba(10,20,32,0.88)';
  x.beginPath(); x.roundRect(6,6,500,100,50); x.fill();
  x.strokeStyle=color; x.lineWidth=5; x.stroke();
  x.fillStyle=color; x.font='bold 44px Segoe UI, sans-serif';
  x.textAlign='center'; x.textBaseline='middle'; x.fillText(text,256,58);
  const tex=new THREE.CanvasTexture(c);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));
  sp.scale.set(1.7*scale,0.37*scale,1); sp.renderOrder=20; sp.visible=false;
  scene.add(sp); return sp;
}
export const clamp01=v=>Math.max(0,Math.min(1,v));
export const seg=(p,a,b)=>clamp01((p-a)/(b-a));
export const ease=v=>v*v*(3-2*v);
export const lerp=(a,b,k)=>a+(b-a)*k;
