import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";

// =====================================================
// ESCAPE SCHOOL - V2 PROPRE
// =====================================================

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 45, 90);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

// Départ dans la cour, face à l'école
camera.position.set(0, 1.65, 18);

// RENDERER
const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.body.appendChild(renderer.domElement);

// =====================================================
// LUMIERES
// =====================================================

const hemisphere = new THREE.HemisphereLight(
  0xdff5ff,
  0x666666,
  2.2
);

scene.add(hemisphere);

const sun = new THREE.DirectionalLight(0xfff4d6, 2);

sun.position.set(15, 30, 20);
sun.castShadow = true;

sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -40;
sun.shadow.camera.right = 40;
sun.shadow.camera.top = 40;
sun.shadow.camera.bottom = -40;

scene.add(sun);

// =====================================================
// MATERIAUX
// =====================================================

const MAT = {
  wall: new THREE.MeshStandardMaterial({
    color: 0xf2dfbd
  }),

  floor: new THREE.MeshStandardMaterial({
    color: 0xd8c5a6
  }),

  corridor: new THREE.MeshStandardMaterial({
    color: 0xe8d7bc
  }),

  wood: new THREE.MeshStandardMaterial({
    color: 0x9a6334
  }),

  desk: new THREE.MeshStandardMaterial({
    color: 0xc88b45
  }),

  chair: new THREE.MeshStandardMaterial({
    color: 0x36698b
  }),

  board: new THREE.MeshStandardMaterial({
    color: 0x25543c
  }),

  white: new THREE.MeshStandardMaterial({
    color: 0xf5f5f5
  }),

  door: new THREE.MeshStandardMaterial({
    color: 0x7d4d29
  }),

  glass: new THREE.MeshStandardMaterial({
    color: 0x91d5ee,
    transparent: true,
    opacity: 0.55
  }),

  grass: new THREE.MeshStandardMaterial({
    color: 0x71a84a
  }),

  playground: new THREE.MeshStandardMaterial({
    color: 0xb89c77
  }),

  leaves: new THREE.MeshStandardMaterial({
    color: 0x4f8d3d
  }),

  metal: new THREE.MeshStandardMaterial({
    color: 0x777777
  })
};

// =====================================================
// COLLISIONS
// =====================================================

const colliders = [];

function addCollider(mesh) {
  mesh.updateMatrixWorld(true);

  colliders.push(
    new THREE.Box3().setFromObject(mesh)
  );
}

// =====================================================
// CREATION OBJET GENERIQUE
// =====================================================

function box(
  x,
  y,
  z,
  width,
  height,
  depth,
  material,
  collision = false
) {
  const object = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  );

  object.position.set(x, y, z);

  object.castShadow = true;
  object.receiveShadow = true;

  scene.add(object);

  if (collision) {
    addCollider(object);
  }

  return object;
}

// =====================================================
// TERRAIN
// =====================================================

box(
  0,
  -0.12,
  5,
  60,
  0.2,
  60,
  MAT.grass
);

// COUR
box(
  0,
  0,
  19,
  30,
  0.1,
  14,
  MAT.playground
);

// =====================================================
// ECOLE
// =====================================================

// Sol
box(
  0,
  0.02,
  0,
  30,
  0.12,
  24,
  MAT.floor
);

// =====================================================
// MURS EXTERIEURS
// =====================================================

// Mur arrière
box(
  0,
  1.5,
  -12,
  30,
  3,
  0.35,
  MAT.wall,
  true
);

// Mur gauche
box(
  -15,
  1.5,
  0,
  0.35,
  3,
  24,
  MAT.wall,
  true
);

// Mur droit
box(
  15,
  1.5,
  0,
  0.35,
  3,
  24,
  MAT.wall,
  true
);

// Façade gauche avec ouverture centrale
box(
  -9,
  1.5,
  12,
  12,
  3,
  0.35,
  MAT.wall,
  true
);

// Façade droite avec ouverture centrale
box(
  9,
  1.5,
  12,
  12,
  3,
  0.35,
  MAT.wall,
  true
);

// Dessus de l'entrée
box(
  0,
  2.65,
  12,
  6,
  0.7,
  0.35,
  MAT.wall,
  true
);

// =====================================================
// COULOIR CENTRAL
// =====================================================

box(
  0,
  0.08,
  0,
  30,
  0.08,
  3.5,
  MAT.corridor
);

// =====================================================
// MURS ENTRE COULOIR ET PIECES
// =====================================================

function corridorWall(z) {
  const segments = [
    [-13.4, 2.8],
    [-9.4, 2.8],
    [-5.4, 2.8],
    [-1.4, 2.8],
    [2.6, 2.8],
    [6.6, 2.8],
    [10.6, 2.8],
    [14.1, 1.4]
  ];

  for (const [x, width] of segments) {
    box(
      x,
      1.5,
      z,
      width,
      3,
      0.25,
      MAT.wall,
      true
    );
  }
}

corridorWall(-1.75);
corridorWall(1.75);

// =====================================================
// SEPARATION DES PIECES
// =====================================================

for (const x of [-7.5, 0, 7.5]) {
  box(
    x,
    1.5,
    -6.9,
    0.25,
    3,
    10.1,
    MAT.wall,
    true
  );

  box(
    x,
    1.5,
    6.9,
    0.25,
    3,
    10.1,
    MAT.wall,
    true
  );
}

// =====================================================
// PORTES
// =====================================================

function createDoor(x, z) {
  const door = box(
    x,
    1.05,
    z,
    1.15,
    2.1,
    0.1,
    MAT.door,
    false
  );

  // La porte est légèrement ouverte pour laisser passer le joueur
  door.rotation.y = Math.PI / 2.8;

  return door;
}

createDoor(-11.5, -1.70);
createDoor(-4, -1.70);
createDoor(4, -1.70);
createDoor(11.5, -1.70);

createDoor(-11.5, 1.70);
createDoor(-4, 1.70);
createDoor(4, 1.70);
createDoor(11.5, 1.70);

// =====================================================
// BUREAUX D'ELEVES
// =====================================================

function createStudentDesk(x, z, rotation = 0) {
  const group = new THREE.Group();

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.12, 0.65),
    MAT.desk
  );

  top.position.y = 0.72;
  top.castShadow = true;

  group.add(top);

  for (const px of [-0.45, 0.45]) {
    for (const pz of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.7, 0.07),
        MAT.metal
      );

      leg.position.set(px, 0.35, pz);

      group.add(leg);
    }
  }

  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.1, 0.5),
    MAT.chair
  );

  seat.position.set(0, 0.45, 0.75);

  group.add(seat);

  const chairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.65, 0.1),
    MAT.chair
  );

  chairBack.position.set(0, 0.75, 1);

  group.add(chairBack);

  group.position.set(x, 0, z);
  group.rotation.y = rotation;

  scene.add(group);
}

// =====================================================
// CLASSES
// =====================================================

function createClassroom(centerX, centerZ, direction) {
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = centerX - 2 + col * 2;

      const z =
        centerZ +
        direction * (-2 + row * 2);

      createStudentDesk(
        x,
        z,
        direction === 1 ? 0 : Math.PI
      );
    }
  }

  // Tableau
  box(
    centerX,
    1.7,
    centerZ - direction * 4.45,
    3.7,
    1.2,
    0.12,
    MAT.board
  );

  // Bureau professeur
  box(
    centerX + 2.1,
    0.7,
    centerZ - direction * 3.25,
    1.8,
    1.1,
    0.8,
    MAT.wood,
    true
  );
}

// Classe 3
createClassroom(-11.2, -7, 1);

// Classe 4
createClassroom(11.2, -7, 1);

// Classe 1
createClassroom(-11.2, 7, -1);

// Classe 2
createClassroom(11.2, 7, -1);

// =====================================================
// BIBLIOTHEQUE
// =====================================================

function createBookshelf(x, z, rotation = 0) {
  const group = new THREE.Group();

  const back = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 2.3, 0.3),
    MAT.wood
  );

  group.add(back);

  for (let i = 0; i < 3; i++) {
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.08, 0.55),
      MAT.wood
    );

    shelf.position.y = -0.75 + i * 0.75;

    group.add(shelf);

    for (let j = 0; j < 6; j++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(
          0.25,
          0.45 + Math.random() * 0.2,
          0.22
        ),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color().setHSL(
            Math.random(),
            0.55,
            0.5
          )
        })
      );

      book.position.set(
        -0.95 + j * 0.38,
        -0.45 + i * 0.75,
        0.2
      );

      group.add(book);
    }
  }

  group.position.set(x, 1.15, z);
  group.rotation.y = rotation;

  scene.add(group);
}

createBookshelf(-6, -10.5);
createBookshelf(-3.2, -10.5);

createBookshelf(
  -6.5,
  -6.5,
  Math.PI / 2
);

box(
  -3.7,
  0.6,
  -7,
  2.8,
  1,
  1.3,
  MAT.wood,
  true
);

// =====================================================
// CANTINE
// =====================================================

function createCanteenTable(x, z) {
  box(
    x,
    0.65,
    z,
    3.2,
    0.15,
    1,
    MAT.desk,
    true
  );

  box(
    x,
    0.35,
    z - 0.85,
    3.2,
    0.4,
    0.35,
    MAT.chair
  );

  box(
    x,
    0.35,
    z + 0.85,
    3.2,
    0.4,
    0.35,
    MAT.chair
  );
}

createCanteenTable(3.7, -5);
createCanteenTable(3.7, -8);
createCanteenTable(3.7, -10);

// =====================================================
// TOILETTES
// =====================================================

function createToilet(x, z) {
  box(
    x,
    0.35,
    z,
    0.7,
    0.7,
    0.9,
    MAT.white,
    true
  );

  box(
    x,
    0.85,
    z + 0.36,
    0.7,
    0.9,
    0.22,
    MAT.white
  );
}

createToilet(9, -5);
createToilet(11, -5);
createToilet(9, -8);
createToilet(11, -8);

box(
  13.3,
  0.85,
  -7,
  0.6,
  0.2,
  2.5,
  MAT.white,
  true
);

// =====================================================
// DIRECTION
// =====================================================

box(
  -4,
  0.75,
  7,
  3,
  0.15,
  1.4,
  MAT.wood,
  true
);

box(
  -4,
  0.45,
  8.4,
  0.9,
  0.9,
  0.9,
  MAT.chair
);

box(
  -6.5,
  1,
  10.5,
  1.5,
  2,
  0.6,
  MAT.wood,
  true
);

// =====================================================
// ACCUEIL
// =====================================================

box(
  3.8,
  0.7,
  7,
  3,
  1.3,
  0.7,
  MAT.wood,
  true
);

// =====================================================
// FENETRES
// =====================================================

function createWindow(x, z, rotation = 0) {
  const windowObject = box(
    x,
    1.75,
    z,
    2.2,
    1.15,
    0.08,
    MAT.glass
  );

  windowObject.rotation.y = rotation;
}

// arrière
for (let x = -12; x <= 12; x += 4) {
  createWindow(x, -11.79);
}

// côtés
for (let z = -8; z <= 8; z += 4) {
  createWindow(
    -14.8,
    z,
    Math.PI / 2
  );

  createWindow(
    14.8,
    z,
    Math.PI / 2
  );
}

// =====================================================
// COUR
// =====================================================

// Bancs
box(
  -9,
  0.45,
  18,
  3,
  0.18,
  0.6,
  MAT.wood,
  true
);

box(
  9,
  0.45,
  21,
  3,
  0.18,
  0.6,
  MAT.wood,
  true
);

// =====================================================
// ARBRES
// =====================================================

function createTree(x, z) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.35,
      0.5,
      3,
      12
    ),
    MAT.wood
  );

  trunk.position.set(x, 1.5, z);
  trunk.castShadow = true;

  scene.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.SphereGeometry(
      1.7,
      16,
      16
    ),
    MAT.leaves
  );

  leaves.position.set(x, 3.4, z);
  leaves.castShadow = true;

  scene.add(leaves);
}

createTree(-12, 23);
createTree(12, 23);

// =====================================================
// CONTROLES POV
// =====================================================

const controls = new PointerLockControls(
  camera,
  document.body
);

// =====================================================
// BOUTON START
// =====================================================

const startScreen =
  document.getElementById("startScreen");

const startButton =
  document.getElementById("startButton");

if (!startButton) {
  console.error(
    "ERREUR : #startButton introuvable dans index.html"
  );
}

if (!startScreen) {
  console.error(
    "ERREUR : #startScreen introuvable dans index.html"
  );
}

if (startButton) {
  startButton.addEventListener(
    "click",
    () => {
      controls.lock();
    }
  );
}

controls.addEventListener(
  "lock",
  () => {
    if (startScreen) {
      startScreen.style.display = "none";
    }
  }
);

controls.addEventListener(
  "unlock",
  () => {
    if (startScreen) {
      startScreen.style.display = "flex";
    }
  }
);

// =====================================================
// CLAVIER
// =====================================================

const keys = {};

document.addEventListener(
  "keydown",
  (event) => {
    keys[event.code] = true;
  }
);

document.addEventListener(
  "keyup",
  (event) => {
    keys[event.code] = false;
  }
);

// =====================================================
// COLLISION DU JOUEUR
// =====================================================

const playerRadius = 0.32;

function playerCollides(position) {
  const playerBox = new THREE.Box3(
    new THREE.Vector3(
      position.x - playerRadius,
      0.15,
      position.z - playerRadius
    ),

    new THREE.Vector3(
      position.x + playerRadius,
      1.8,
      position.z + playerRadius
    )
  );

  for (const collider of colliders) {
    if (playerBox.intersectsBox(collider)) {
      return true;
    }
  }

  return false;
}

// =====================================================
// MOUVEMENT
// =====================================================

const clock = new THREE.Clock();

const movementSpeed = 4.5;

function movement(delta) {
  if (!controls.isLocked) {
    return;
  }

  // AVANT
  if (
    keys["KeyW"] ||
    keys["KeyZ"]
  ) {
    const previous =
      camera.position.clone();

    controls.moveForward(
      movementSpeed * delta
    );

    if (playerCollides(camera.position)) {
      camera.position.copy(previous);
    }
  }

  // ARRIERE
  if (keys["KeyS"]) {
    const previous =
      camera.position.clone();

    controls.moveForward(
      -movementSpeed * delta
    );

    if (playerCollides(camera.position)) {
      camera.position.copy(previous);
    }
  }

  // GAUCHE
  if (
    keys["KeyA"] ||
    keys["KeyQ"]
  ) {
    const previous =
      camera.position.clone();

    controls.moveRight(
      -movementSpeed * delta
    );

    if (playerCollides(camera.position)) {
      camera.position.copy(previous);
    }
  }

  // DROITE
  if (keys["KeyD"]) {
    const previous =
      camera.position.clone();

    controls.moveRight(
      movementSpeed * delta
    );

    if (playerCollides(camera.position)) {
      camera.position.copy(previous);
    }
  }

  camera.position.y = 1.65;
}

// =====================================================
// BOUCLE DU JEU
// =====================================================

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(
    clock.getDelta(),
    0.05
  );

  movement(delta);

  renderer.render(
    scene,
    camera
  );
}

animate();

// =====================================================
// REDIMENSIONNEMENT
// =====================================================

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

console.log(
  "Escape School V2 charge avec succes."
);
