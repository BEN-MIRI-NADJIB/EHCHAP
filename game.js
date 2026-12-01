import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";

// ESCAPE SCHOOL - V2.1
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 45, 95);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 1.65, 18);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff5ff, 0x777777, 1.7));
const sun = new THREE.DirectionalLight(0xfff1d0, 2.2);
sun.position.set(12, 25, 16);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -35;
sun.shadow.camera.right = 35;
sun.shadow.camera.top = 35;
sun.shadow.camera.bottom = -35;
scene.add(sun);

const material = (color, options = {}) => new THREE.MeshStandardMaterial({ color, ...options });
const MAT = {
  wall: material(0xf2dfbd), floor: material(0xd8c5a6), corridor: material(0xe9dfca),
  wood: material(0x925c32), desk: material(0xc98942), chair: material(0x32749a),
  board: material(0x24583e), white: material(0xf7f7f2), door: material(0x74431f),
  metal: material(0x656b70), grass: material(0x72a94f), yard: material(0xb69b77),
  glass: material(0x9bdcf2, { transparent: true, opacity: 0.55 }),
  ceiling: material(0xf4f0e6), red: material(0xc84a43), yellow: material(0xf2c84b),
  blue: material(0x3e79b8), green: material(0x4e9b63), dark: material(0x252525)
};

const colliders = [];
function addCollider(object) {
  object.updateMatrixWorld(true);
  colliders.push(new THREE.Box3().setFromObject(object));
}
function box(x, y, z, w, h, d, mat, collision = false) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  if (collision) addCollider(mesh);
  return mesh;
}
function cylinder(x, y, z, rt, rb, h, mat, collision = false) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 16), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  if (collision) addCollider(mesh);
  return mesh;
}
function textSign(text, x, y, z, rotationY = 0, width = 2.4, height = 0.55) {
  const canvas = document.createElement("canvas");
  canvas.width = 768; canvas.height = 192;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff8df"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#6e4426"; ctx.lineWidth = 18; ctx.strokeRect(9, 9, 750, 174);
  ctx.fillStyle = "#382518"; ctx.font = "bold 58px Arial";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, 384, 96);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
  sign.position.set(x, y, z); sign.rotation.y = rotationY; scene.add(sign);
  return sign;
}
function poster(x, y, z, color, rotationY = 0) {
  const p = box(x, y, z, 0.85, 1.1, 0.035, color);
  p.rotation.y = rotationY; return p;
}

// Terrain, cour et bâtiment
box(0, -0.13, 5, 65, 0.2, 65, MAT.grass);
box(0, 0, 19, 30, 0.1, 14, MAT.yard);
box(0, 0.02, 0, 30, 0.12, 24, MAT.floor);
box(0, 0.08, 0, 30, 0.08, 3.5, MAT.corridor);
box(0, 3.02, 0, 30, 0.12, 24, MAT.ceiling);

// Murs extérieurs, entrée ouverte
box(0, 1.5, -12, 30, 3, 0.35, MAT.wall, true);
box(-15, 1.5, 0, 0.35, 3, 24, MAT.wall, true);
box(15, 1.5, 0, 0.35, 3, 24, MAT.wall, true);
box(-9, 1.5, 12, 12, 3, 0.35, MAT.wall, true);
box(9, 1.5, 12, 12, 3, 0.35, MAT.wall, true);
box(0, 2.65, 12, 6, 0.7, 0.35, MAT.wall, true);
textSign("ECOLE PRIMAIRE", 0, 3.55, 11.8, 0, 5, 0.8);

// Murs du couloir avec huit ouvertures
function corridorWall(z) {
  const segments = [[-13.25,3.5],[-9.5,1.8],[-6,3.6],[-2.25,1.9],[1.75,3.5],[5.5,1.8],[9,3.6],[13,3.8]];
  for (const [x,w] of segments) box(x, 1.5, z, w, 3, 0.25, MAT.wall, true);
}
corridorWall(-1.75); corridorWall(1.75);
for (const x of [-7.5, 0, 7.5]) {
  box(x, 1.5, -6.9, 0.25, 3, 10.1, MAT.wall, true);
  box(x, 1.5, 6.9, 0.25, 3, 10.1, MAT.wall, true);
}

// Portes ouvertes, cadres, poignées et panneaux
function doorway(x, z, label, opensNorth) {
  const side = opensNorth ? -1 : 1;
  box(x - 0.72, 1.1, z, 0.12, 2.2, 0.18, MAT.wood);
  box(x + 0.72, 1.1, z, 0.12, 2.2, 0.18, MAT.wood);
  box(x, 2.18, z, 1.55, 0.12, 0.18, MAT.wood);
  const d = box(x + 0.67, 1.08, z + side * 0.63, 1.35, 2.1, 0.1, MAT.door);
  d.rotation.y = Math.PI / 2;
  cylinder(x + 0.57, 1.08, z + side * 1.24, 0.06, 0.06, 0.09, MAT.metal).rotation.x = Math.PI / 2;
  textSign(label, x, 2.55, z + (opensNorth ? 0.14 : -0.14), opensNorth ? 0 : Math.PI, 2.25, 0.5);
}
doorway(-11.5,-1.75,"CLASSE 3",true);
doorway(-4,-1.75,"BIBLIOTHEQUE",true);
doorway(4,-1.75,"CANTINE",true);
doorway(11.5,-1.75,"TOILETTES",true);
doorway(-11.5,1.75,"CLASSE 1",false);
doorway(-4,1.75,"DIRECTION",false);
doorway(4,1.75,"ACCUEIL",false);
doorway(11.5,1.75,"CLASSE 2",false);

// Lampes de couloir
for (let x = -12; x <= 12; x += 4) {
  box(x, 2.88, 0, 1.6, 0.07, 0.45, MAT.white);
  const light = new THREE.PointLight(0xfff4d0, 0.45, 7);
  light.position.set(x, 2.7, 0); scene.add(light);
}

// Affiches scolaires
const posterColors = [MAT.red, MAT.yellow, MAT.blue, MAT.green];
[-9,-5,-1,3,7,11].forEach((x,i) => {
  poster(x, 1.45, -1.60, posterColors[i % 4]);
  poster(x + 1.2, 1.45, 1.60, posterColors[(i+2) % 4]);
});

// Mobilier de classe
function studentDesk(x, z, rot = 0) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.05,0.11,0.62), MAT.desk); top.position.y=0.72; g.add(top);
  for (const px of [-0.42,0.42]) for (const pz of [-0.22,0.22]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06,0.68,0.06), MAT.metal); leg.position.set(px,0.34,pz); g.add(leg);
  }
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48,0.1,0.48), MAT.chair); seat.position.set(0,0.45,0.72); g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.48,0.55,0.09), MAT.chair); back.position.set(0,0.72,0.93); g.add(back);
  g.position.set(x,0,z); g.rotation.y=rot; scene.add(g);
}
function classroom(cx, cz, direction) {
  for (let r=0;r<3;r++) for (let c=0;c<3;c++) studentDesk(cx-2+c*2, cz+direction*(-2+r*2), direction===1?0:Math.PI);
  box(cx,1.7,cz-direction*4.45,3.7,1.2,0.12,MAT.board);
  box(cx+2.1,0.65,cz-direction*3.25,1.8,1,0.8,MAT.wood,true);
}
classroom(-11.2,-7,1); classroom(11.2,-7,1); classroom(-11.2,7,-1); classroom(11.2,7,-1);

// Bibliothèque
function bookshelf(x,z,rot=0) {
  const g=new THREE.Group();
  const back=new THREE.Mesh(new THREE.BoxGeometry(2.5,2.3,0.3),MAT.wood); g.add(back);
  for(let i=0;i<3;i++) {
    const shelf=new THREE.Mesh(new THREE.BoxGeometry(2.4,0.08,0.55),MAT.wood); shelf.position.y=-0.75+i*0.75; g.add(shelf);
    for(let j=0;j<6;j++) {
      const colors=[0xc84a43,0x3e79b8,0xf2c84b,0x4e9b63,0x8e5aa7];
      const book=new THREE.Mesh(new THREE.BoxGeometry(0.25,0.48+(j%2)*0.12,0.22),material(colors[(i+j)%colors.length]));
      book.position.set(-0.95+j*0.38,-0.45+i*0.75,0.2); g.add(book);
    }
  }
  g.position.set(x,1.15,z); g.rotation.y=rot; scene.add(g);
}
bookshelf(-6,-10.5); bookshelf(-3.2,-10.5); bookshelf(-6.5,-6.5,Math.PI/2);
box(-3.7,0.6,-7,2.8,1,1.3,MAT.wood,true);

// Cantine
function canteenTable(x,z) {
  box(x,0.65,z,3.2,0.15,1,MAT.desk,true);
  box(x,0.35,z-0.85,3.2,0.4,0.35,MAT.chair);
  box(x,0.35,z+0.85,3.2,0.4,0.35,MAT.chair);
}
canteenTable(3.7,-5); canteenTable(3.7,-8); canteenTable(3.7,-10);

// Toilettes
function toilet(x,z) {
  box(x,0.35,z,0.7,0.7,0.9,MAT.white,true);
  box(x,0.85,z+0.35,0.7,0.9,0.22,MAT.white);
}
toilet(9,-5); toilet(11,-5); toilet(9,-8); toilet(11,-8);
box(13.3,0.85,-7,0.6,0.2,2.5,MAT.white,true);

// Direction et accueil
box(-4,0.75,7,3,0.15,1.4,MAT.wood,true);
box(-4,0.45,8.4,0.9,0.9,0.9,MAT.chair);
box(-6.5,1,10.5,1.5,2,0.6,MAT.wood,true);
box(3.8,0.7,7,3,1.3,0.7,MAT.wood,true);

// Fenêtres extérieures
function windowPanel(x,z,rot=0) {
  const w=box(x,1.75,z,2.2,1.15,0.08,MAT.glass); w.rotation.y=rot;
}
for(let x=-12;x<=12;x+=4) windowPanel(x,-11.79);
for(let z=-8;z<=8;z+=4) { windowPanel(-14.8,z,Math.PI/2); windowPanel(14.8,z,Math.PI/2); }

// Cour, bancs, marelle, arbres
box(-9,0.45,18,3,0.18,0.6,MAT.wood,true);
box(9,0.45,21,3,0.18,0.6,MAT.wood,true);
for(let i=0;i<6;i++) {
  const tile=box(-1.25+(i%2)*1.25,0.07,18+Math.floor(i/2)*1.25,1,0.035,1,[MAT.red,MAT.yellow,MAT.blue,MAT.green][i%4]);
  tile.receiveShadow=false;
}
function tree(x,z) {
  cylinder(x,1.5,z,0.35,0.5,3,MAT.wood,true);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.7,16,16),material(0x4f8d3d)); crown.position.set(x,3.4,z); crown.castShadow=true; scene.add(crown);
}
tree(-12,23); tree(12,23);

// Viseur
const crosshair=document.createElement("div");
crosshair.textContent="+";
Object.assign(crosshair.style,{position:"fixed",left:"50%",top:"50%",transform:"translate(-50%,-50%)",color:"white",fontSize:"24px",fontWeight:"bold",textShadow:"0 0 4px #000",zIndex:"5",display:"none",pointerEvents:"none"});
document.body.appendChild(crosshair);

// Contrôles POV
const controls=new PointerLockControls(camera,document.body);
const startScreen=document.getElementById("startScreen");
const startButton=document.getElementById("startButton");
if(!startButton || !startScreen) throw new Error("index.html doit contenir #startScreen et #startButton");
startButton.addEventListener("click",()=>controls.lock());
controls.addEventListener("lock",()=>{startScreen.style.display="none";crosshair.style.display="block";});
controls.addEventListener("unlock",()=>{startScreen.style.display="flex";crosshair.style.display="none";});

const keys={};
addEventListener("keydown",e=>keys[e.code]=true);
addEventListener("keyup",e=>keys[e.code]=false);
const clock=new THREE.Clock();
const speed=4.5;
const playerRadius=0.32;
function collides(position) {
  const player=new THREE.Box3(new THREE.Vector3(position.x-playerRadius,0.15,position.z-playerRadius),new THREE.Vector3(position.x+playerRadius,1.8,position.z+playerRadius));
  return colliders.some(c=>player.intersectsBox(c));
}
function tryMove(method,amount) {
  const previous=camera.position.clone(); controls[method](amount);
  if(collides(camera.position)) camera.position.copy(previous);
}
function updateMovement(delta) {
  if(!controls.isLocked) return;
  if(keys.KeyW||keys.KeyZ) tryMove("moveForward",speed*delta);
  if(keys.KeyS) tryMove("moveForward",-speed*delta);
  if(keys.KeyA||keys.KeyQ) tryMove("moveRight",-speed*delta);
  if(keys.KeyD) tryMove("moveRight",speed*delta);
  camera.position.y=1.65;
}
function animate() {
  requestAnimationFrame(animate);
  updateMovement(Math.min(clock.getDelta(),0.05));
  renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight);
});
console.log("Escape School V2.1 charge avec succes.");