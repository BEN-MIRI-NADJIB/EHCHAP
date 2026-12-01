import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";

// ============================================================
// ESCAPE SCHOOL V3 - IMMERSIVE INTERACTION BUILD
// Controls: ZQSD/WASD, Shift run, E interact, Esc mouse
// No external assets required: sounds are generated with Web Audio.
// ============================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd8f0);
scene.fog = new THREE.Fog(0x9bd8f0, 50, 105);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 1.65, 18);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

// ---------- LIGHTING ----------
scene.add(new THREE.HemisphereLight(0xeaf9ff, 0x6f725f, 1.65));
const sun = new THREE.DirectionalLight(0xfff0cf, 2.4);
sun.position.set(18, 30, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -38;
sun.shadow.camera.right = 38;
sun.shadow.camera.top = 38;
sun.shadow.camera.bottom = -38;
sun.shadow.bias = -0.0004;
scene.add(sun);

const mat = (color, options = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.02, ...options });
const MAT = {
  wall: mat(0xe9dfc8), wallLower: mat(0xb7d2cb), floor: mat(0xc9b897), corridor: mat(0xdcd6c8),
  ceiling: mat(0xf0eee7), wood: mat(0x78502f), door: mat(0x6f4326, { roughness: 0.52 }),
  desk: mat(0xb97936), chair: mat(0x21658b), board: mat(0x194d37), white: mat(0xf6f6f2),
  metal: mat(0x667078, { metalness: 0.65, roughness: 0.3 }), glass: mat(0x9edcf1, { transparent: true, opacity: 0.45, roughness: 0.1 }),
  grass: mat(0x6fa24c), yard: mat(0xaf9879), red: mat(0xc84a43), yellow: mat(0xefc44c),
  blue: mat(0x3e79b8), green: mat(0x4e9b63), dark: mat(0x25282b), rubber: mat(0x262626, { roughness: 0.95 })
};

const staticColliders = [];
const interactiveDoors = [];
const interactables = [];
const raycaster = new THREE.Raycaster();
raycaster.far = 2.8;

function box(x, y, z, w, h, d, material, collision = false, parent = scene) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  if (collision) {
    mesh.updateMatrixWorld(true);
    staticColliders.push(new THREE.Box3().setFromObject(mesh));
  }
  return mesh;
}
function cylinder(x, y, z, rt, rb, h, material, parent = scene) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 18), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function canvasLabel(text, x, y, z, rotationY = 0, width = 2.35, height = 0.52) {
  const canvas = document.createElement("canvas");
  canvas.width = 768; canvas.height = 192;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff8df"; ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = "#755033"; ctx.lineWidth = 18; ctx.strokeRect(9, 9, 750, 174);
  ctx.fillStyle = "#35271e"; ctx.font = "bold 56px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, 384, 98);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
  label.position.set(x, y, z); label.rotation.y = rotationY; scene.add(label);
}

// ---------- BUILDING ----------
box(0, -0.13, 5, 65, 0.2, 65, MAT.grass);
box(0, 0, 19, 30, 0.1, 14, MAT.yard);
box(0, 0.02, 0, 30, 0.12, 24, MAT.floor);
box(0, 0.08, 0, 30, 0.08, 3.5, MAT.corridor);
box(0, 3.04, 0, 30, 0.12, 24, MAT.ceiling);
box(0, 1.5, -12, 30, 3, 0.35, MAT.wall, true);
box(-15, 1.5, 0, 0.35, 3, 24, MAT.wall, true);
box(15, 1.5, 0, 0.35, 3, 24, MAT.wall, true);
box(-9, 1.5, 12, 12, 3, 0.35, MAT.wall, true);
box(9, 1.5, 12, 12, 3, 0.35, MAT.wall, true);
box(0, 2.68, 12, 6, 0.65, 0.35, MAT.wall, true);
canvasLabel("ECOLE PRIMAIRE", 0, 3.55, 11.8, 0, 5, 0.8);

function corridorWall(z) {
  const s = [[-13.25,3.5],[-9.5,1.8],[-6,3.6],[-2.25,1.9],[1.75,3.5],[5.5,1.8],[9,3.6],[13,3.8]];
  for (const [x,w] of s) {
    box(x, 1.5, z, w, 3, 0.25, MAT.wall, true);
    box(x, 0.55, z + Math.sign(z) * 0.02, w, 1.05, 0.27, MAT.wallLower);
  }
}
corridorWall(-1.75); corridorWall(1.75);
for (const x of [-7.5, 0, 7.5]) {
  box(x, 1.5, -6.9, 0.25, 3, 10.1, MAT.wall, true);
  box(x, 1.5, 6.9, 0.25, 3, 10.1, MAT.wall, true);
}

// ---------- PROCEDURAL AUDIO ----------
let audioContext = null;
let masterGain = null;
function initAudio() {
  if (audioContext) { if (audioContext.state === "suspended") audioContext.resume(); return; }
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.28;
  masterGain.connect(audioContext.destination);
}
function noiseBurst(duration, gainValue, lowpass, pitchDrop = false) {
  if (!audioContext) return;
  const count = Math.floor(audioContext.sampleRate * duration);
  const buffer = audioContext.createBuffer(1, count, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < count; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / count);
  const source = audioContext.createBufferSource(); source.buffer = buffer;
  const filter = audioContext.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = lowpass;
  const gain = audioContext.createGain(); gain.gain.setValueAtTime(gainValue, audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  source.connect(filter); filter.connect(gain); gain.connect(masterGain); source.start();
  if (pitchDrop) filter.frequency.exponentialRampToValueAtTime(120, audioContext.currentTime + duration);
}
function tone(freq, duration, gainValue, type = "sine") {
  if (!audioContext) return;
  const osc = audioContext.createOscillator(); const gain = audioContext.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  osc.connect(gain); gain.connect(masterGain); osc.start(); osc.stop(audioContext.currentTime + duration);
}
function playDoorSound(opening) {
  noiseBurst(opening ? 0.55 : 0.38, 0.22, opening ? 900 : 650, true);
  tone(opening ? 115 : 85, 0.28, 0.12, "sawtooth");
  setTimeout(() => noiseBurst(0.09, opening ? 0.09 : 0.22, 1200), opening ? 260 : 300);
}
function playStep(outside, running) {
  noiseBurst(running ? 0.09 : 0.12, running ? 0.18 : 0.13, outside ? 500 : 850, true);
  tone(outside ? 72 : 105, 0.08, 0.05, "sine");
}

// ---------- INTERACTIVE DOORS ----------
function createDoor(x, z, label, north) {
  const side = north ? -1 : 1;
  box(x - 0.75, 1.12, z, 0.13, 2.24, 0.2, MAT.wood);
  box(x + 0.75, 1.12, z, 0.13, 2.24, 0.2, MAT.wood);
  box(x, 2.2, z, 1.62, 0.13, 0.2, MAT.wood);
  canvasLabel(label, x, 2.57, z + (north ? 0.14 : -0.14), north ? 0 : Math.PI, 2.25, 0.5);

  const pivot = new THREE.Group();
  pivot.position.set(x - 0.68, 0, z);
  scene.add(pivot);
  const slab = box(0.68, 1.08, 0, 1.36, 2.12, 0.11, MAT.door, false, pivot);
  box(0.68, 1.72, north ? 0.061 : -0.061, 0.88, 0.42, 0.018, MAT.glass, false, pivot);
  const knob = cylinder(1.18, 1.05, north ? 0.095 : -0.095, 0.065, 0.065, 0.12, MAT.metal, pivot);
  knob.rotation.x = Math.PI / 2;

  const door = { pivot, slab, knob, label, isOpen: false, target: 0, angle: 0, collider: new THREE.Box3(), north };
  slab.userData.door = door; knob.userData.door = door;
  interactables.push(slab, knob); interactiveDoors.push(door);
  updateDoorCollider(door);
}
function updateDoorCollider(door) {
  door.pivot.updateMatrixWorld(true);
  door.collider.setFromObject(door.slab);
}
function toggleDoor(door) {
  door.isOpen = !door.isOpen;
  door.target = door.isOpen ? (door.north ? Math.PI / 2 : -Math.PI / 2) : 0;
  playDoorSound(door.isOpen);
}
createDoor(-11.5,-1.75,"CLASSE 3",true);
createDoor(-4,-1.75,"BIBLIOTHEQUE",true);
createDoor(4,-1.75,"CANTINE",true);
createDoor(11.5,-1.75,"TOILETTES",true);
createDoor(-11.5,1.75,"CLASSE 1",false);
createDoor(-4,1.75,"DIRECTION",false);
createDoor(4,1.75,"ACCUEIL",false);
createDoor(11.5,1.75,"CLASSE 2",false);

// ---------- SCHOOL DETAILS ----------
for (let x = -12; x <= 12; x += 4) {
  box(x, 2.9, 0, 1.7, 0.06, 0.5, MAT.white);
  const lamp = new THREE.PointLight(0xfff2ce, 0.38, 7); lamp.position.set(x, 2.72, 0); scene.add(lamp);
}
const posterMaterials = [MAT.red, MAT.yellow, MAT.blue, MAT.green];
[-9,-5,-1,3,7,11].forEach((x,i) => {
  box(x, 1.48, -1.60, 0.82, 1.03, 0.035, posterMaterials[i%4]);
  box(x+1.15, 1.48, 1.60, 0.82, 1.03, 0.035, posterMaterials[(i+2)%4]);
});
function studentDesk(x,z,rot=0) {
  const g=new THREE.Group();
  box(0,0.72,0,1.05,0.11,0.62,MAT.desk,false,g);
  for(const px of [-0.42,0.42]) for(const pz of [-0.22,0.22]) box(px,0.34,pz,0.06,0.68,0.06,MAT.metal,false,g);
  box(0,0.45,0.72,0.48,0.1,0.48,MAT.chair,false,g); box(0,0.72,0.93,0.48,0.55,0.09,MAT.chair,false,g);
  g.position.set(x,0,z); g.rotation.y=rot; scene.add(g);
}
function classroom(cx,cz,direction) {
  for(let r=0;r<3;r++) for(let c=0;c<3;c++) studentDesk(cx-2+c*2,cz+direction*(-2+r*2),direction===1?0:Math.PI);
  box(cx,1.7,cz-direction*4.45,3.7,1.2,0.12,MAT.board);
  box(cx+2.1,0.65,cz-direction*3.25,1.8,1,0.8,MAT.wood,true);
  box(cx-2.8,0.9,cz-direction*3.4,0.7,1.8,0.7,MAT.wood,true);
}
classroom(-11.2,-7,1); classroom(11.2,-7,1); classroom(-11.2,7,-1); classroom(11.2,7,-1);
function bookshelf(x,z,rot=0) {
  const g=new THREE.Group(); box(0,0,0,2.5,2.3,0.3,MAT.wood,false,g);
  for(let i=0;i<3;i++) { box(0,-0.75+i*0.75,0.08,2.4,0.08,0.55,MAT.wood,false,g);
    for(let j=0;j<6;j++) box(-0.95+j*0.38,-0.45+i*0.75,0.21,0.25,0.48+(j%2)*0.12,0.22,posterMaterials[(i+j)%4],false,g);
  }
  g.position.set(x,1.15,z); g.rotation.y=rot; scene.add(g);
}
bookshelf(-6,-10.5); bookshelf(-3.2,-10.5); bookshelf(-6.5,-6.5,Math.PI/2);
box(-3.7,0.6,-7,2.8,1,1.3,MAT.wood,true);
function canteenTable(x,z) { box(x,0.65,z,3.2,0.15,1,MAT.desk,true); box(x,0.35,z-0.85,3.2,0.4,0.35,MAT.chair); box(x,0.35,z+0.85,3.2,0.4,0.35,MAT.chair); }
canteenTable(3.7,-5); canteenTable(3.7,-8); canteenTable(3.7,-10);
function toilet(x,z) { box(x,0.35,z,0.7,0.7,0.9,MAT.white,true); box(x,0.85,z+0.35,0.7,0.9,0.22,MAT.white); }
toilet(9,-5); toilet(11,-5); toilet(9,-8); toilet(11,-8); box(13.3,0.85,-7,0.6,0.2,2.5,MAT.white,true);
box(-4,0.75,7,3,0.15,1.4,MAT.wood,true); box(-4,0.45,8.4,0.9,0.9,0.9,MAT.chair); box(-6.5,1,10.5,1.5,2,0.6,MAT.wood,true);
box(3.8,0.7,7,3,1.3,0.7,MAT.wood,true);
function windowPanel(x,z,rot=0) { const w=box(x,1.75,z,2.2,1.15,0.08,MAT.glass); w.rotation.y=rot; }
for(let x=-12;x<=12;x+=4) windowPanel(x,-11.79);
for(let z=-8;z<=8;z+=4) { windowPanel(-14.8,z,Math.PI/2); windowPanel(14.8,z,Math.PI/2); }
box(-9,0.45,18,3,0.18,0.6,MAT.wood,true); box(9,0.45,21,3,0.18,0.6,MAT.wood,true);
for(let i=0;i<6;i++) box(-1.25+(i%2)*1.25,0.07,18+Math.floor(i/2)*1.25,1,0.035,1,posterMaterials[i%4]);
function tree(x,z) { cylinder(x,1.5,z,0.35,0.5,3,MAT.wood); const crown=new THREE.Mesh(new THREE.SphereGeometry(1.7,16,16),MAT.green); crown.position.set(x,3.4,z); crown.castShadow=true; scene.add(crown); }
tree(-12,23); tree(12,23);

// ---------- UI ----------
function uiElement(styles, text="") { const e=document.createElement("div"); e.textContent=text; Object.assign(e.style,styles); document.body.appendChild(e); return e; }
const crosshair=uiElement({position:"fixed",left:"50%",top:"50%",transform:"translate(-50%,-50%)",color:"white",fontSize:"22px",fontWeight:"bold",textShadow:"0 0 5px #000",zIndex:"20",display:"none",pointerEvents:"none"},"+");
const prompt=uiElement({position:"fixed",left:"50%",bottom:"12%",transform:"translateX(-50%)",padding:"10px 18px",borderRadius:"8px",background:"rgba(0,0,0,.68)",color:"white",font:"bold 17px Arial",zIndex:"20",display:"none",pointerEvents:"none"});
const status=uiElement({position:"fixed",top:"16px",left:"16px",padding:"8px 12px",borderRadius:"7px",background:"rgba(0,0,0,.55)",color:"white",font:"14px Arial",zIndex:"20",display:"none",pointerEvents:"none"},"ZQSD : marcher | Shift : courir | E : interagir");

// ---------- CONTROLS ----------
const controls=new PointerLockControls(camera,document.body);
const startScreen=document.getElementById("startScreen");
const startButton=document.getElementById("startButton");
if(!startScreen || !startButton) throw new Error("index.html doit contenir #startScreen et #startButton");
startButton.addEventListener("click",()=>{ initAudio(); controls.lock(); });
controls.addEventListener("lock",()=>{ startScreen.style.display="none"; crosshair.style.display="block"; status.style.display="block"; });
controls.addEventListener("unlock",()=>{ startScreen.style.display="flex"; crosshair.style.display="none"; prompt.style.display="none"; status.style.display="none"; });

const keys={};
let currentDoor=null;
addEventListener("keydown",e=>{
  keys[e.code]=true;
  if(e.code==="KeyE" && !e.repeat && currentDoor) toggleDoor(currentDoor);
});
addEventListener("keyup",e=>keys[e.code]=false);

const clock=new THREE.Clock();
const playerRadius=0.32;
let walkTime=0;
let stepTimer=0;
function playerBoxAt(pos) {
  return new THREE.Box3(new THREE.Vector3(pos.x-playerRadius,0.15,pos.z-playerRadius),new THREE.Vector3(pos.x+playerRadius,1.8,pos.z+playerRadius));
}
function collides(pos) {
  const player=playerBoxAt(pos);
  if(staticColliders.some(c=>player.intersectsBox(c))) return true;
  return interactiveDoors.some(d=>Math.abs(d.angle) < 1.18 && player.intersectsBox(d.collider));
}
function tryMove(method,amount) {
  const old=camera.position.clone(); controls[method](amount); if(collides(camera.position)) camera.position.copy(old);
}
function updateDoors(delta) {
  for(const d of interactiveDoors) {
    const diff=d.target-d.angle;
    if(Math.abs(diff)>0.002) {
      d.angle += Math.sign(diff)*Math.min(Math.abs(diff),delta*3.2);
      d.pivot.rotation.y=d.angle; updateDoorCollider(d);
    }
  }
}
function updateInteraction() {
  raycaster.setFromCamera(new THREE.Vector2(0,0),camera);
  const hit=raycaster.intersectObjects(interactables,false)[0];
  currentDoor=hit?.object?.userData?.door || null;
  if(currentDoor && controls.isLocked) {
    prompt.style.display="block";
    prompt.textContent=currentDoor.isOpen ? "[E] Fermer la porte" : "[E] Ouvrir la porte";
  } else prompt.style.display="none";
}
function updateMovement(delta) {
  if(!controls.isLocked) return;
  const moving=keys.KeyW||keys.KeyZ||keys.KeyS||keys.KeyA||keys.KeyQ||keys.KeyD;
  const running=Boolean(keys.ShiftLeft||keys.ShiftRight);
  const speed=running?7.2:4.4;
  if(keys.KeyW||keys.KeyZ) tryMove("moveForward",speed*delta);
  if(keys.KeyS) tryMove("moveForward",-speed*delta);
  if(keys.KeyA||keys.KeyQ) tryMove("moveRight",-speed*delta);
  if(keys.KeyD) tryMove("moveRight",speed*delta);
  if(moving) {
    walkTime+=delta*(running?13:9);
    camera.position.y=1.65+Math.sin(walkTime)*0.022;
    stepTimer-=delta;
    if(stepTimer<=0) { playStep(camera.position.z>12,running); stepTimer=running?0.31:0.46; }
  } else { camera.position.y += (1.65-camera.position.y)*Math.min(1,delta*10); stepTimer=0; }
}
function animate() {
  requestAnimationFrame(animate);
  const delta=Math.min(clock.getDelta(),0.05);
  updateDoors(delta); updateMovement(delta); updateInteraction(); renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{ camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });
console.log("Escape School V3 immersive charge avec succes.");
