import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";


// ==============================
// SCENE
// ==============================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x87ceeb);


// ==============================
// CAMERA
// ==============================

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(0, 1.7, 18);


// ==============================
// RENDERER
// ==============================

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);


// ==============================
// LIGHT
// ==============================

const ambient = new THREE.HemisphereLight(
  0xffffff,
  0x666666,
  2
);

scene.add(ambient);


const sun = new THREE.DirectionalLight(
  0xffffff,
  2
);

sun.position.set(10, 20, 10);

sun.castShadow = true;

scene.add(sun);


// ==============================
// SOL
// ==============================

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 60),
  new THREE.MeshStandardMaterial({
    color: 0xc8b89f
  })
);

floor.rotation.x = -Math.PI / 2;

floor.receiveShadow = true;

scene.add(floor);


// ==============================
// CREATION DES MURS
// ==============================

function createWall(x, z, width, depth) {

  const wall = new THREE.Mesh(

    new THREE.BoxGeometry(
      width,
      3,
      depth
    ),

    new THREE.MeshStandardMaterial({
      color: 0xf2e2c4
    })

  );

  wall.position.set(
    x,
    1.5,
    z
  );

  wall.castShadow = true;
  wall.receiveShadow = true;

  scene.add(wall);

}


// ==============================
// MURS EXTERIEURS
// ==============================

createWall(0, -12, 30, 0.4);
createWall(-15, 0, 0.4, 24);
createWall(15, 0, 0.4, 24);


// Mur avant avec ouverture centrale
createWall(-9, 12, 12, 0.4);
createWall(9, 12, 12, 0.4);


// ==============================
// COULOIR CENTRAL
// ==============================

createWall(
  -11,
  0,
  8,
  0.25
);

createWall(
  11,
  0,
  8,
  0.25
);


// ==============================
// SEPARATION DES SALLES
// ==============================

// Côté gauche

createWall(-7.5, -6, 0.25, 12);
createWall(-7.5, 6, 0.25, 12);


// Côté droit

createWall(7.5, -6, 0.25, 12);
createWall(7.5, 6, 0.25, 12);


// ==============================
// TABLES DE CLASSE
// ==============================

function createDesk(x, z) {

  const desk = new THREE.Mesh(

    new THREE.BoxGeometry(
      1.3,
      0.15,
      0.7
    ),

    new THREE.MeshStandardMaterial({
      color: 0xc88b45
    })

  );

  desk.position.set(
    x,
    0.75,
    z
  );

  desk.castShadow = true;

  scene.add(desk);

}


// Quelques bureaux pour commencer

for (let x = -13; x <= -9; x += 2) {

  for (let z = -10; z <= -4; z += 2) {

    createDesk(x, z);

  }

}


for (let x = 9; x <= 13; x += 2) {

  for (let z = 4; z <= 10; z += 2) {

    createDesk(x, z);

  }

}


// ==============================
// CONTROLES POV
// ==============================

const controls = new PointerLockControls(
  camera,
  document.body
);


const startScreen =
  document.getElementById("startScreen");

const startButton =
  document.getElementById("startButton");


startButton.addEventListener(
  "click",
  () => {

    controls.lock();

  }
);


controls.addEventListener(
  "lock",
  () => {

    startScreen.style.display = "none";

  }
);


controls.addEventListener(
  "unlock",
  () => {

    startScreen.style.display = "flex";

  }
);


// ==============================
// CLAVIER
// ==============================

const keys = {};

document.addEventListener(
  "keydown",
  event => {

    keys[event.code] = true;

  }
);


document.addEventListener(
  "keyup",
  event => {

    keys[event.code] = false;

  }
);


// ==============================
// DEPLACEMENT
// ==============================

const clock = new THREE.Clock();

const speed = 5;


function movement(delta) {

  if (!controls.isLocked)
    return;


  if (
    keys["KeyW"] ||
    keys["KeyZ"]
  ) {

    controls.moveForward(
      speed * delta
    );

  }


  if (keys["KeyS"]) {

    controls.moveForward(
      -speed * delta
    );

  }


  if (
    keys["KeyA"] ||
    keys["KeyQ"]
  ) {

    controls.moveRight(
      -speed * delta
    );

  }


  if (keys["KeyD"]) {

    controls.moveRight(
      speed * delta
    );

  }

}


// ==============================
// BOUCLE DU JEU
// ==============================

function animate() {

  requestAnimationFrame(
    animate
  );


  const delta =
    clock.getDelta();


  movement(delta);


  renderer.render(
    scene,
    camera
  );

}


animate();


// ==============================
// REDIMENSIONNEMENT
// ==============================

window.addEventListener(
  "resize",
  () => {

    camera.aspect =
      window.innerWidth /
      window.innerHeight;


    camera.updateProjectionMatrix();


    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );

  }
);