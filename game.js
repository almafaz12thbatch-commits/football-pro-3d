import * as THREE from "three";

const viewport = document.querySelector("#viewport");
const $ = (id) => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb2bd);
scene.fog = new THREE.Fog(0x9bb2bd, 95, 230);

const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 500);
camera.position.set(0, 31, 43);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
viewport.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xddeeff, 0x263b2b, 2.0));
const sun = new THREE.DirectionalLight(0xfff3dc, 3.1);
sun.position.set(-35, 65, 28);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -75; sun.shadow.camera.right = 75;
sun.shadow.camera.top = 65; sun.shadow.camera.bottom = -65;
sun.shadow.bias = -0.00015;
scene.add(sun);

const fill = new THREE.DirectionalLight(0x8eb9ff, 1.1);
fill.position.set(40, 24, -35); scene.add(fill);

const mat = (color, roughness=0.82, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const grassMat = new THREE.MeshStandardMaterial({color:0x2b743f, roughness:1});
const whiteMat = new THREE.MeshStandardMaterial({color:0xf1f1e8, roughness:.85});
const darkMat = mat(0x101c1b);
const field = new THREE.Group(); scene.add(field);

function box(parent, w,h,d, material, x,y,z, cast=true, receive=true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  m.position.set(x,y,z); m.castShadow=cast; m.receiveShadow=receive; parent.add(m); return m;
}
function line(parent, points, material, radius=.045) {
  const curve = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(16,points.length*5), radius, 6, false), material);
  mesh.position.y=.055; parent.add(mesh); return mesh;
}

// Pitch base and alternating grass bands.
box(field, 112, .7, 76, mat(0x1b2a21), 0, -.42, 0, false, true);
for(let i=0;i<12;i++){
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(9.15,68), mat(i%2?0x2e8145:0x28783f));
  stripe.rotation.x=-Math.PI/2; stripe.position.set(-50.4+i*9.15,-.055,0); stripe.receiveShadow=true; field.add(stripe);
}
const markings = new THREE.Group(); field.add(markings);
line(markings,[[-49,0,-33],[49,0,-33],[49,0,33],[-49,0,33],[-49,0,-33]],whiteMat,.075);
line(markings,[[0,0,-33],[0,0,33]],whiteMat,.065);
const circlePts=[]; for(let i=0;i<=64;i++){const a=i/64*Math.PI*2;circlePts.push([9.15*Math.cos(a),0,9.15*Math.sin(a)]);}
line(markings,circlePts,whiteMat,.065);
const spot = new THREE.Mesh(new THREE.CircleGeometry(.16,20),whiteMat); spot.rotation.x=-Math.PI/2;spot.position.set(0,.06,0);markings.add(spot);
for(const z of [-33,33]){
  line(markings,[[-8,0,z>0?33: -33],[-8,0,z>0?24:-24],[8,0,z>0?24:-24],[8,0,z>0?33:-33]],whiteMat,.06);
  line(markings,[[-19,0,z>0?33:-33],[-19,0,z>0?13:-13],[19,0,z>0?13:-13],[19,0,z>0?33:-33]],whiteMat,.06);
}
const spot2=new THREE.Mesh(new THREE.CircleGeometry(.14,16),whiteMat);spot2.rotation.x=-Math.PI/2;spot2.position.set(0,.06,25.7);markings.add(spot2);
const spot3=spot2.clone();spot3.position.z=-25.7;markings.add(spot3);

// Goals.
const goalMat=mat(0xf2f4ec,.42,.25);
function makeGoal(z, direction){
  const g=new THREE.Group(); scene.add(g);
  const depth=direction*3.3;
  box(g,.22,2.55,.22,goalMat,0,1.25,z);
  box(g,.22,2.55,.22,goalMat,0,1.25,z+depth);
  box(g,7.5,.22,.22,goalMat,0,2.5,z);
  // net grid
  const netMat=new THREE.LineBasicMaterial({color:0xdce6e2,transparent:true,opacity:.38});
  for(let x=-3.6;x<=3.61;x+=.6){
    const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x,.05,z),new THREE.Vector3(x,2.45,z),new THREE.Vector3(x,2.45,z+depth)]);
    g.add(new THREE.Line(geo,netMat));
  }
  for(let y=.2;y<=2.5;y+=.45){
    const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.6,y,z),new THREE.Vector3(3.6,y,z),new THREE.Vector3(3.6,y,z+depth),new THREE.Vector3(-3.6,y,z+depth)]);
    g.add(new THREE.Line(geo,netMat));
  }
  return g;
}
makeGoal(-33,-1); makeGoal(33,1);

// Stadium bowl: tiers, fascia, seats, crowd silhouettes.
const stadium = new THREE.Group(); scene.add(stadium);
const tierMaterials=[mat(0x283a37),mat(0x344642),mat(0x1c2d2a)];
for(let tier=0;tier<3;tier++){
  const y=5+tier*4.3, inset=tier*3;
  box(stadium,124-inset*2,3,15,tierMaterials[tier],0,y,-48+inset*.25);
  box(stadium,124-inset*2,3,15,tierMaterials[tier],0,y,48-inset*.25);
  box(stadium,15,3,96-inset*2,tierMaterials[tier],-60+inset*.25,y,0);
  box(stadium,15,3,96-inset*2,tierMaterials[tier],60-inset*.25,y,0);
}
const seatColors=[0x6d8276,0xb2b7a5,0x496a5b,0x9d5947,0x466a92,0xd0c8a2];
const crowdGeo=new THREE.SphereGeometry(.22,5,4);
const crowdMat=seatColors.map(c=>mat(c,.95));
for(let side=0;side<4;side++){
  for(let i=0;i<460;i++){
    const a=Math.random();
    let x,z,y=7+Math.random()*9;
    if(side<2){x=(Math.random()-.5)*108;z=side===0?-43:43;}
    else{x=side===2?-55:55;z=(Math.random()-.5)*72;}
    const person=new THREE.Mesh(crowdGeo,crowdMat[Math.floor(Math.random()*crowdMat.length)]);
    person.position.set(x,y,z+(side<2?(side===0?-a*13:a*13):(side===2?-a*13:a*13)));
    person.scale.set(.8,1.4,.8);stadium.add(person);
  }
}
// Roof trusses and floodlight towers.
const steel=mat(0x243b39,.48,.55);
for(const x of [-59,59]){
  for(const z of [-45,45]){
    box(stadium,.65,23,.65,steel,x,11,z);
    box(stadium,12,.45,1.2,mat(0xe6f1ff,.2),x,23,z);
    const lamp=new THREE.SpotLight(0xf1f6ff,95,115,Math.PI/4,.45,1.2);
    lamp.position.set(x,22,z);lamp.target.position.set(x*.35,0,z*.35);
    scene.add(lamp,lamp.target);
  }
}
// LED boards around the pitch.
const boardMat=mat(0x152a24,.45,.25);
for(const z of [-36.5,36.5]){
  box(stadium,100,1.05,.5,boardMat,0,.65,z);
  for(let i=0;i<10;i++){
    const sign=box(stadium,9.3,.56,.04,mat(i%2?0x9fdc42:0xd7ff55,.45),-45+i*10,.72,z+(z<0?-.27:.27),false,false);
  }
}
for(const x of [-52,52]) box(stadium,.5,1,66,boardMat,x,.65,0);

// Player models: layered low-poly athletic body with animated legs/arms.
const skinMats=[mat(0x9b6748),mat(0xc68e68),mat(0xe0b18d),mat(0x754a36)];
const whiteKit=mat(0xe7e9ec,.7), darkKit=mat(0x142a55,.72), trimWhite=mat(0xffffff);
const bootMat=mat(0x111517,.55), sockHome=mat(0xe8e9ed), sockAway=mat(0x142a55);
const players=[];
function capsule(parent,r,len,material,x,y,z){
  const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,4,8),material);
  m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}
function makePlayer(team,index,x,z,keeper=false){
  const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
  const skin=skinMats[(index*3+team)%skinMats.length];
  const shirt=team===0?whiteKit:darkKit;
  const socks=team===0?sockHome:sockAway;
  const body=new THREE.Group();root.add(body);
  const torso=capsule(body,.48,.72,shirt,0,1.62,0);torso.scale.set(1.05,1, .65);
  const shorts=new THREE.Mesh(new THREE.BoxGeometry(.86,.42,.52),team===0?mat(0xd8dce2):mat(0x101a36));
  shorts.position.y=1.05;shorts.castShadow=true;body.add(shorts);
  const neck=capsule(body,.13,.18,skin,0,2.17,0);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.31,12,10),skin);head.position.y=2.48;head.scale.set(.86,1.12,.9);head.castShadow=true;body.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.315,10,7),mat(index%2?0x241a15:0x39271c));hair.position.set(0,2.66,-.015);hair.scale.set(.9,.5,.9);body.add(hair);
  const armL=capsule(body,.14,.55,shirt,-.58,1.62,0);armL.rotation.z=-.16;
  const armR=capsule(body,.14,.55,shirt,.58,1.62,0);armR.rotation.z=.16;
  const legL=new THREE.Group(),legR=new THREE.Group();legL.position.set(-.24,.9,0);legR.position.set(.24,.9,0);body.add(legL,legR);
  capsule(legL,.17,.52,team===0?mat(0x9c9ea3):mat(0x101a36),0,-.25,0);
  capsule(legR,.17,.52,team===0?mat(0x9c9ea3):mat(0x101a36),0,-.25,0);
  capsule(legL,.13,.48,socks,0,-.68,0);capsule(legR,.13,.48,socks,0,-.68,0);
  const footL=box(legL,.24,.13,.48,bootMat,0,-.98,-.12);
  const footR=box(legR,.24,.13,.48,bootMat,0,-.98,-.12);
  const numberMat=mat(team===0?0x25364b:0xffffff);
  const number=new THREE.Mesh(new THREE.PlaneGeometry(.32,.34),numberMat);number.position.set(0,1.65,.315);body.add(number);
  players.push({root,body,legL,legR,armL,armR,team,index,homeX:x,homeZ:z,velocity:new THREE.Vector3(),keeper,number:keeper?1:index+1});
  return players[players.length-1];
}
const homePositions=[[-25,-18],[-9,-21],[9,-21],[25,-18],[-30,-5],[-12,-7],[12,-7],[30,-5],[-17,13],[0,20],[17,13]];
const awayPositions=homePositions.map(([x,z])=>[-x,-z]);
homePositions.forEach((p,i)=>makePlayer(0,i,p[0],p[1],i===0));
awayPositions.forEach((p,i)=>makePlayer(1,i,p[0],p[1],i===0));

// Ball with panel pattern.
const ballMat=mat(0xf6f6ef,.42);
const ball=new THREE.Mesh(new THREE.SphereGeometry(.36,24,18),ballMat);ball.position.set(0,.38,0);ball.castShadow=true;scene.add(ball);
const ballMark= new THREE.Group();ball.add(ballMark);
for(let i=0;i<5;i++){
  const patch=new THREE.Mesh(new THREE.CircleGeometry(.09,5),mat(0x17201d));
  patch.position.set(Math.cos(i*1.256)*.345,Math.sin(i*1.256)*.345,0);
  patch.lookAt(new THREE.Vector3(0,0,1));ballMark.add(patch);
}
const ballVelocity=new THREE.Vector3();
let selected=9, started=false, paused=false, elapsed=0, homeScore=0, awayScore=0, goalFlashTimer=0;
const keys={};
let lastTime=performance.now();
let cameraMode="follow";
const clockEl=$("clock");
const homePlayers=players.filter(p=>p.team===0);
const awayPlayers=players.filter(p=>p.team===1);
const active=()=>players[selected];

function resetPositions(){
  players.forEach(p=>{p.root.position.set(p.homeX,0,p.homeZ);p.velocity.set(0,0,0);p.body.rotation.set(0,0,0);});
  ball.position.set(0,.38,0);ballVelocity.set(0,0,0);selected=9;
}
function resetMatch(){
  elapsed=0;homeScore=0;awayScore=0;$("home-score").textContent="0";$("away-score").textContent="0";
  resetPositions();paused=false;$("pause-screen").classList.add("hidden");
}
function setTeams(){
  $("home-name").textContent=$("home-team").value.toUpperCase();
  $("away-name").textContent=$("away-team").value.toUpperCase();
  $("player-role").textContent="CF · "+$("home-team").value.toUpperCase();
}
function closestHome(){
  let best=9,dist=Infinity;
  homePlayers.forEach((p,i)=>{const d=p.root.position.distanceTo(ball.position);if(d<dist){dist=d;best=i;}});
  selected=best;
}
function shoot(power=15){
  const p=active();if(!p)return;
  const dir=new THREE.Vector3(0,0,-1).applyAxisAngle(new THREE.Vector3(0,1,0),p.root.rotation.y);
  const toward=ball.position.clone().sub(p.root.position);
  if(toward.length()>3.3)return;
  dir.y=.12;dir.normalize();ballVelocity.copy(dir.multiplyScalar(power));ballVelocity.y=3.0;
}
function passBall(){
  const p=active();if(!p)return;
  const nearby=homePlayers.filter(q=>q!==p).sort((a,b)=>a.root.position.distanceTo(p.root.position)-b.root.position.distanceTo(p.root.position))[0];
  if(!nearby)return;
  const dir=nearby.root.position.clone().sub(ball.position).normalize();
  if(ball.position.distanceTo(p.root.position)<3.4){ballVelocity.copy(dir.multiplyScalar(10));ballVelocity.y=.8;}
}
function updateControlled(p,dt){
  const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0);
  const side=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  const input=new THREE.Vector3(side,0,-forward);
  if(input.lengthSq()>0){
    input.normalize();
    const speed=(keys.ShiftLeft||keys.ShiftRight)?10.5:7.2;
    p.velocity.x=THREE.MathUtils.damp(p.velocity.x,input.x*speed,8,dt);
    p.velocity.z=THREE.MathUtils.damp(p.velocity.z,input.z*speed,8,dt);
    p.root.rotation.y=Math.atan2(input.x,-input.z);
  }else{
    p.velocity.x=THREE.MathUtils.damp(p.velocity.x,0,7,dt);
    p.velocity.z=THREE.MathUtils.damp(p.velocity.z,0,7,dt);
  }
  p.root.position.x=THREE.MathUtils.clamp(p.root.position.x+p.velocity.x*dt,-47,47);
  p.root.position.z=THREE.MathUtils.clamp(p.root.position.z+p.velocity.z*dt,-31,31);
}
function updateAI(dt){
  // Opponents press the ball; teammates maintain a loose formation.
  const nearestAway=awayPlayers.reduce((a,b)=>b.root.position.distanceTo(ball.position)<a.root.position.distanceTo(ball.position)?b:a);
  awayPlayers.forEach(p=>{
    const target=p===nearestAway?ball.position.clone():new THREE.Vector3(p.homeX,p.root.position.y,p.homeZ);
    if(p===nearestAway){target.x=THREE.MathUtils.clamp(target.x,-42,42);target.z=THREE.MathUtils.clamp(target.z,-29,29);}
    const dx=target.x-p.root.position.x,dz=target.z-p.root.position.z;
    const d=Math.hypot(dx,dz);
    if(d>.8){p.velocity.x=THREE.MathUtils.damp(p.velocity.x,dx/d*(p===nearestAway?5.5:2.2),4,dt);p.velocity.z=THREE.MathUtils.damp(p.velocity.z,dz/d*(p===nearestAway?5.5:2.2),4,dt);p.root.rotation.y=Math.atan2(p.velocity.x,-p.velocity.z);}
    p.root.position.x+=p.velocity.x*dt;p.root.position.z+=p.velocity.z*dt;
    if(p===nearestAway&&d<2.0&&Math.random()<.008){const dir=new THREE.Vector3(0,0,1);ballVelocity.copy(dir.multiplyScalar(8));}
  });
  homePlayers.forEach(p=>{
    if(p===active())return;
    const target=new THREE.Vector3(p.homeX,p.root.position.y,p.homeZ);
    const dx=target.x-p.root.position.x,dz=target.z-p.root.position.z,d=Math.hypot(dx,dz);
    p.root.position.x+=dx* Math.min(1,dt*.7);p.root.position.z+=dz*Math.min(1,dt*.7);
  });
}
function animatePlayers(t){
  players.forEach(p=>{
    const speed=Math.hypot(p.velocity.x,p.velocity.z);
    const stride=Math.min(1,speed/7);
    const phase=t*.012+p.index*1.7;
    p.legL.rotation.x=Math.sin(phase)*.72*stride;
    p.legR.rotation.x=Math.sin(phase+Math.PI)*.72*stride;
    p.armL.rotation.x=Math.sin(phase+Math.PI)*.32*stride;
    p.armR.rotation.x=Math.sin(phase)*.32*stride;
    p.body.position.y=Math.abs(Math.sin(phase*2))*.07*stride;
    p.body.rotation.z=-p.velocity.x*.018;
  });
}
function updateBall(dt){
  ballVelocity.y-=9.8*dt;
  ball.position.addScaledVector(ballVelocity,dt);
  if(ball.position.y<.36){ball.position.y=.36;if(ballVelocity.y<-.8)ballVelocity.y*=-.42;else ballVelocity.y=0;}
  ballVelocity.x*=Math.pow(.986,dt*60);ballVelocity.z*=Math.pow(.986,dt*60);
  ball.rotation.x+=ballVelocity.z*dt*1.8;ball.rotation.z-=ballVelocity.x*dt*1.8;
  // Player-ball contact nudges the ball forward while dribbling.
  const p=active(),distance=ball.position.distanceTo(p.root.position);
  if(distance<1.35&&ballVelocity.length()<4){
    const dir=new THREE.Vector3(0,0,-1).applyAxisAngle(new THREE.Vector3(0,1,0),p.root.rotation.y);
    ballVelocity.addScaledVector(dir,2.8*dt);
  }
  // Goals.
  if(Math.abs(ball.position.z)>34 && Math.abs(ball.position.x)<3.7){
    if(ball.position.z<0)homeScore++;else awayScore++;
    $("home-score").textContent=homeScore;$("away-score").textContent=awayScore;
    $("goal-banner").classList.remove("hidden");goalFlashTimer=2.1;
    resetPositions();
  } else if(Math.abs(ball.position.z)>37 || Math.abs(ball.position.x)>53){
    ball.position.set(0,.38,0);ballVelocity.set(0,0,0);
  }
}
function updateCamera(dt){
  const p=active();

  // eFootball-style third-person camera: stay behind the controlled player.
  // Use actual movement direction while running so the camera follows turns naturally.
  const movement = new THREE.Vector3(p.velocity.x, 0, p.velocity.z);
  const moving = movement.lengthSq() > 0.35;
  let forward;
  if(moving){
    forward = movement.normalize();
  }else{
    // Player model faces local -Z; convert that facing direction into world space.
    forward = new THREE.Vector3(0, 0, -1)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), p.root.rotation.y)
      .normalize();
  }

  const speed = Math.hypot(p.velocity.x, p.velocity.z);
  const followDistance = THREE.MathUtils.lerp(9.5, 12.5, Math.min(speed / 10.5, 1));
  const cameraHeight = 5.8;
  const behind = forward.clone().multiplyScalar(-followDistance);
  const desired = p.root.position.clone().add(behind);
  desired.y = cameraHeight;

  // Keep the player slightly below screen centre and show some space ahead.
  const look = p.root.position.clone()
    .add(forward.clone().multiplyScalar(4.0));
  look.y = 1.65;

  desired.x = THREE.MathUtils.clamp(desired.x, -48, 48);
  desired.z = THREE.MathUtils.clamp(desired.z, -35, 35);

  const smooth = 1 - Math.exp(-4.8 * dt);
  camera.position.lerp(desired, smooth);
  camera.lookAt(look);
}
function updateHUD(){
  const p=active();$("player-name").textContent=`PLAYER ${p.number}`;
  $("player-avatar").textContent=String(p.number).padStart(2,"0");
}
function tick(now){
  requestAnimationFrame(tick);
  const dt=Math.min((now-lastTime)/1000,.04);lastTime=now;
  if(started&&!paused){
    elapsed+=dt;
    const mins=Math.floor(elapsed/60).toString().padStart(2,"0");
    const secs=Math.floor(elapsed%60).toString().padStart(2,"0");
    clockEl.textContent=`${mins}:${secs}`;
    updateControlled(active(),dt);updateAI(dt);updateBall(dt);updateCamera(dt);animatePlayers(now);
  }else{
    camera.position.lerp(new THREE.Vector3(0,34,57),.012);camera.lookAt(0,0,0);
    animatePlayers(now);
  }
  if(goalFlashTimer>0){goalFlashTimer-=dt;if(goalFlashTimer<=0)$("goal-banner").classList.add("hidden");}
  renderer.render(scene,camera);
}
function resize(){
  const w=viewport.clientWidth||window.innerWidth,h=viewport.clientHeight||window.innerHeight;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
}
window.addEventListener("resize",resize);resize();

window.addEventListener("keydown",e=>{
  if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();
  keys[e.code]=true;
  if(e.repeat)return;
  if(e.code==="KeyQ"&&started){closestHome();updateHUD();}
  if(e.code==="Space"&&started&&!paused)shoot(17);
  if(e.code==="KeyE"&&started&&!paused)passBall();
  if(e.code==="Escape"&&started){paused=!paused;$("pause-screen").classList.toggle("hidden",!paused);}
});
window.addEventListener("keyup",e=>{keys[e.code]=false;});

$("kickoff-btn").addEventListener("click",()=>{
  setTeams();resetMatch();started=true;$("start-screen").classList.add("hidden");updateHUD();
});
$("pause-btn").addEventListener("click",()=>{if(!started)return;paused=true;$("pause-screen").classList.remove("hidden");});
$("resume-btn").addEventListener("click",()=>{paused=false;$("pause-screen").classList.add("hidden");});
$("restart-btn").addEventListener("click",()=>{resetMatch();});
$("home-team").addEventListener("change",setTeams);$("away-team").addEventListener("change",setTeams);

try{
  const loading=$("loading");
  setTimeout(()=>loading.classList.add("hidden"),650);
  requestAnimationFrame(tick);
}catch(err){
  $("error-message").textContent="The game could not start: "+err.message;
  $("error-message").classList.remove("hidden");
  $("loading").classList.add("hidden");
}
