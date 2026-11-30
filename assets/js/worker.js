/* worker.js — figur pekerja animasi prosedural + pose per aksi + efek gali.
   Dipakai bersama oleh halaman proses (detail) dan mode PLAY di index. */
import * as THREE from 'three';
import { MAT, box, cyl } from './common.js';

export function makeWorker(scene,shirtColor,pantsColor){
  const g=new THREE.Group();
  const shirt=new THREE.MeshStandardMaterial({color:shirtColor,roughness:.85});
  const pants=new THREE.MeshStandardMaterial({color:pantsColor,roughness:.85});
  const skin=new THREE.MeshStandardMaterial({color:0xe8b98d,roughness:.8});
  function leg(side){
    const p=new THREE.Group(); p.position.set(0.11*side,0.82,0); g.add(p);
    box(0.13,0.8,0.15,pants,0,-0.4,0,p);
    box(0.14,0.07,0.26,MAT.steel,0,-0.79,0.04,p);
    return p;
  }
  const legL=leg(-1), legR=leg(1);
  const torsoG=new THREE.Group(); torsoG.position.y=0.82; g.add(torsoG);
  box(0.46,0.6,0.24,shirt,0,0.31,0,torsoG);
  const headG=new THREE.Group(); headG.position.y=0.68; torsoG.add(headG);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.13,14,12),skin);
  head.position.y=0.08; head.castShadow=true; headG.add(head);
  const helm=new THREE.Mesh(new THREE.SphereGeometry(0.145,14,8,0,Math.PI*2,0,Math.PI/2),MAT.helmet);
  helm.position.y=0.11; helm.castShadow=true; headG.add(helm);
  cyl(0.17,0.02,MAT.helmet,0,0.11,0,headG);
  function arm(side){
    const p=new THREE.Group(); p.position.set(0.28*side,0.55,0); torsoG.add(p);
    box(0.1,0.42,0.11,shirt,0,-0.21,0,p);
    const f=new THREE.Group(); f.position.y=-0.42; p.add(f);
    box(0.09,0.38,0.1,skin,0,-0.19,0,f);
    return {p,f};
  }
  const armL=arm(-1), armR=arm(1);
  const tools={};
  const shovel=new THREE.Group();
  cyl(0.02,0.75,MAT.wood,0,-0.3,0,shovel); box(0.16,0.2,0.03,MAT.steel,0,-0.72,0,shovel);
  shovel.position.set(0,-0.4,0.06); armR.f.add(shovel); tools.shovel=shovel;
  const trowel=new THREE.Group();
  box(0.05,0.12,0.02,MAT.wood,0,-0.05,0,trowel); box(0.13,0.16,0.015,MAT.steel,0,-0.2,0,trowel);
  const blob=box(0.11,0.05,0.13,MAT.wetmix,0,-0.31,0,trowel); blob.visible=false;
  trowel.position.set(0,-0.4,0.05); armR.f.add(trowel); tools.trowel=trowel;
  const hammer=new THREE.Group();
  cyl(0.018,0.3,MAT.wood,0,-0.12,0,hammer); box(0.16,0.06,0.06,MAT.steel,0,-0.28,0,hammer);
  hammer.position.set(0,-0.4,0.05); armR.f.add(hammer); tools.hammer=hammer;
  const rollT=new THREE.Group();
  cyl(0.09,0.72,MAT.fabric,0,0,0,rollT,'x');
  rollT.position.set(0,-0.42,0.1); armL.f.add(rollT); tools.roll=rollT;
  const bucketT=new THREE.Group();
  cyl(0.13,0.24,MAT.bucket,0,-0.18,0,bucketT,'y',0.1);
  bucketT.position.set(0,-0.4,0.05); armL.f.add(bucketT); tools.bucket=bucketT;
  const gayung=new THREE.Group();
  cyl(0.02,0.3,MAT.wood,0,-0.1,0,gayung); cyl(0.07,0.09,MAT.bucket,0,-0.3,0,gayung,'y',0.05);
  gayung.position.set(0,-0.4,0.05); armR.f.add(gayung); tools.gayung=gayung;
  const roller=new THREE.Group();
  cyl(0.015,0.25,MAT.steel,0,-0.1,0,roller); cyl(0.045,0.22,MAT.paint,0,-0.28,0,roller,'x');
  roller.position.set(0,-0.4,0.05); armR.f.add(roller); tools.roller=roller;
  const stick=new THREE.Group();
  cyl(0.016,0.8,MAT.wood,0,-0.35,0,stick);
  stick.position.set(0,-0.4,0.05); armR.f.add(stick); tools.stick=stick;
  Object.values(tools).forEach(t=>t.visible=false);
  scene.add(g);
  return {g,torsoG,headG,armL,armR,legL,legR,tools,blob,
    target:new THREE.Vector3(0,0,2), face:0, action:'idle', tool:null, phase:Math.random()*6};
}
export function setTool(w,name){
  w.tool=name;
  Object.entries(w.tools).forEach(([k,t])=>t.visible=(k===name));
  if(name!=='trowel') w.blob.visible=false;
}
export function setWorker(w,cfg){
  if(!cfg) return;
  w.target.set(cfg.p[0],0,cfg.p[1]); w.face=cfg.f; w.action=cfg.a; setTool(w,cfg.tool||null);
  w.blob.visible=!!cfg.blob;
}
export function pose(w,t){
  const a=w.action, ph=w.phase, s=Math.sin;
  const moving=w.g.position.distanceTo(w.target)>0.12;
  if(moving){ w.legL.rotation.x=s(t*7+ph)*0.55; w.legR.rotation.x=-s(t*7+ph)*0.55; }
  else if(a==='dig'||a==='scoop'){ w.legL.rotation.x=-0.3; w.legR.rotation.x=0.35; }
  else { w.legL.rotation.x=0.04*s(t*1.3+ph); w.legR.rotation.x=-0.04*s(t*1.3+ph); }
  w.g.position.y=moving?Math.abs(s(t*7+ph))*0.04:0;
  w.torsoG.rotation.x=0.03*s(t*1.3+ph); w.torsoG.rotation.y=0;
  w.armL.p.rotation.set(0.06*s(t*1.3+ph),0,0.1); w.armR.p.rotation.set(-0.06*s(t*1.3+ph),0,-0.1);
  w.armL.f.rotation.x=-0.15; w.armR.f.rotation.x=-0.15;
  w.headG.rotation.y=0.1*s(t*0.7+ph); w.headG.rotation.x=0;
  if(a==='dig'){
    w.torsoG.rotation.x=0.5+0.22*s(t*2.3+ph);
    w.armR.p.rotation.x=-1.35+0.45*s(t*2.3+ph); w.armL.p.rotation.x=-1.15+0.45*s(t*2.3+ph);
    w.armL.f.rotation.x=-0.3; w.armR.f.rotation.x=-0.3;
  } else if(a==='scoop'){
    w.torsoG.rotation.x=0.42+0.3*s(t*1.7+ph);
    w.armR.p.rotation.x=-1.0+0.5*s(t*1.7+ph); w.armL.p.rotation.x=-0.9+0.5*s(t*1.7+ph);
    w.armL.f.rotation.x=-0.4; w.armR.f.rotation.x=-0.4;
  } else if(a==='lift'){
    w.torsoG.rotation.x=0.3+0.28*s(t*1.5+ph);
    w.armR.p.rotation.x=-0.8+0.3*s(t*1.5+ph); w.armL.p.rotation.x=-0.8+0.3*s(t*1.5+ph);
  } else if(a==='mix'){
    w.torsoG.rotation.x=0.42;
    w.armR.p.rotation.x=-1.05+0.28*Math.cos(t*3.2+ph); w.armR.p.rotation.z=0.3*s(t*3.2+ph);
    w.armR.f.rotation.x=-0.5; w.armL.p.rotation.x=-0.7; w.armL.f.rotation.x=-0.5;
  } else if(a==='pour'){
    w.torsoG.rotation.x=0.18;
    w.armL.p.rotation.x=-2.2+0.15*s(t*1.6+ph); w.armL.f.rotation.x=-0.9;
    w.armR.p.rotation.x=-0.5;
  } else if(a==='hold'){
    w.armL.p.rotation.x=-1.5+0.05*s(t*2+ph); w.armR.p.rotation.x=-1.5-0.05*s(t*2+ph);
    w.armL.f.rotation.x=-0.1; w.armR.f.rotation.x=-0.1;
    w.torsoG.rotation.x=0.08;
  } else if(a==='press'){
    w.torsoG.rotation.x=0.22;
    w.armL.p.rotation.x=-1.25+0.18*s(t*3+ph); w.armR.p.rotation.x=-1.25+0.18*s(t*3+2);
    w.armL.f.rotation.x=-0.2; w.armR.f.rotation.x=-0.2;
  } else if(a==='trowel'){
    w.torsoG.rotation.x=0.16;
    w.armR.p.rotation.x=-1.1+0.32*s(t*3.4+ph); w.armR.f.rotation.x=-0.45+0.3*Math.cos(t*3.4+ph);
  } else if(a==='staple'){
    w.torsoG.rotation.x=0.1;
    w.armL.p.rotation.x=-1.5;
    w.armR.p.rotation.x=-1.6+0.5*Math.max(0,s(t*4.5+ph)); w.armR.f.rotation.x=-0.3;
  } else if(a==='carry'){
    w.armL.p.rotation.x=-0.7; w.armR.p.rotation.x=-0.7;
    w.armL.f.rotation.x=-0.9; w.armR.f.rotation.x=-0.9;
  } else if(a==='point'){
    w.armR.p.rotation.x=-1.45; w.armR.f.rotation.x=0;
    w.headG.rotation.y=0.3*s(t*0.9+ph);
  } else if(a==='spray'){
    w.torsoG.rotation.x=0.12;
    w.armR.p.rotation.x=-1.25+0.12*s(t*2.6+ph); w.armR.f.rotation.x=-0.5+0.2*s(t*5+ph);
    w.armL.p.rotation.x=-0.4;
  } else if(a==='paint'){
    w.armR.p.rotation.x=-1.85+0.55*s(t*2.1+ph); w.armR.f.rotation.x=-0.25;
    w.torsoG.rotation.x=0.06; w.headG.rotation.y=0.15*s(t*1.1+ph);
  } else if(a==='vibrate'){
    w.torsoG.rotation.x=0.3;
    w.armR.p.rotation.x=-0.95+0.06*s(t*28+ph); w.armR.f.rotation.x=-0.35;
    w.armL.p.rotation.x=-0.8;
  } else if(a==='level'){
    w.armL.p.rotation.x=-1.25; w.armR.p.rotation.x=-1.25;
    w.armL.f.rotation.x=-0.05; w.armR.f.rotation.x=-0.05;
    w.headG.rotation.x=0.15;
  } else if(a==='thumbsup'){
    w.armR.p.rotation.x=-3.05; w.armR.f.rotation.x=-0.2;
    w.armL.p.rotation.z=0.5; w.headG.rotation.x=0.12*s(t*2.4+ph);
  }
}

/* Efek gali: partikel tanah beterbangan tiap ayunan cangkul menyentuh tanah,
   plus bekas galian gelap + gundukan kecil yang tertinggal. */
export function makeDirt(scene,{patchY=0.012, patchCount=46}={}){
  const matA=new THREE.MeshStandardMaterial({color:0x6e5136,roughness:1});
  const matB=new THREE.MeshStandardMaterial({color:0x543d28,roughness:1});
  const pool=[];
  for(let i=0;i<70;i++){
    const m=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.045,0.05), i%2?matA:matB);
    m.visible=false; m.castShadow=true; scene.add(m);
    pool.push({m,vx:0,vy:0,vz:0,rx:0,rz:0,life:0});
  }
  let idx=0;
  function spawn(x,y,z,n){
    for(let i=0;i<n;i++){
      const d=pool[idx]; idx=(idx+1)%pool.length;
      d.m.visible=true; d.m.position.set(x+(Math.random()-0.5)*0.15,y,z+(Math.random()-0.5)*0.15);
      d.m.scale.setScalar(0.6+Math.random()*0.9);
      d.vx=(Math.random()-0.5)*1.1; d.vz=(Math.random()-0.5)*1.1-0.4;
      d.vy=1.3+Math.random()*1.1; d.rx=(Math.random()-0.5)*9; d.rz=(Math.random()-0.5)*9;
      d.life=0.85+Math.random()*0.3;
    }
  }
  const patches=[], mounds=[];
  for(let i=0;i<patchCount;i++){
    const p=box(0.52,0.035,0.42,matB,0,-1,0,scene); p.visible=false; patches.push(p);
    const mo=new THREE.Mesh(new THREE.ConeGeometry(0.17,0.13,9),matA);
    mo.visible=false; mo.castShadow=true; scene.add(mo); mounds.push(mo);
  }
  let pIdx=0;
  function spawnPatch(x,z){
    const p=patches[pIdx], mo=mounds[pIdx]; pIdx=(pIdx+1)%patches.length;
    p.visible=true; p.position.set(x,patchY,z); p.rotation.y=Math.random()*0.8;
    mo.visible=true; mo.position.set(x+0.42,patchY+0.05,z+0.3);
    mo.scale.setScalar(0.7+Math.random()*0.6);
  }
  const phases={};
  function update(dt,t,workers){
    workers.forEach((w,wi)=>{
      if(w.action!=='dig'||!w.g.visible){ phases[wi]=null; return; }
      const ph=(t*2.3+w.phase)%(Math.PI*2);
      const prev=phases[wi];
      if(prev!==null&&prev!==undefined&&prev<Math.PI*1.5&&ph>=Math.PI*1.5){
        const fx=w.g.position.x+Math.sin(w.g.rotation.y)*0.55;
        const fz=w.g.position.z+Math.cos(w.g.rotation.y)*0.55;
        spawn(fx,patchY+0.09,fz,7);
        spawnPatch(fx,fz);
      }
      phases[wi]=ph;
    });
    pool.forEach(d=>{
      if(d.life<=0) return;
      d.life-=dt;
      if(d.life<=0){ d.m.visible=false; return; }
      d.vy-=4.6*dt;
      d.m.position.x+=d.vx*dt; d.m.position.y+=d.vy*dt; d.m.position.z+=d.vz*dt;
      if(d.m.position.y<patchY+0.02){ d.m.position.y=patchY+0.02; d.vy=0; d.vx*=0.7; d.vz*=0.7; }
      d.m.rotation.x+=d.rx*dt; d.m.rotation.z+=d.rz*dt;
    });
  }
  function reset(){
    pool.forEach(d=>{ d.life=0; d.m.visible=false; });
    patches.forEach(p=>p.visible=false); mounds.forEach(m=>m.visible=false);
    pIdx=0;
  }
  return {update,reset,spawn,spawnPatch};
}
