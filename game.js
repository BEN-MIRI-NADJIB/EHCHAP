import * as THREE from "three";
alert("V2 CHARGÉE !");
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";

// =====================================================
// ESCAPE SCHOOL - V2
// =====================================================

// ---------- SCENE ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

scene.fog = new THREE.Fog(0x87ceeb, 45, 90);

// ---------- CAMERA ----------
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

camera.position.set(0, 1.65, 18);

// ---------- RENDERER ----------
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
  0x777777,
  2.2
);

scene.add(hemisphere);

const sun = new THREE.DirectionalLight(
  0xfff4d6,
  2
);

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

  classroom: new THREE.MeshStandardMaterial({
    color: 0xe8d1a5
  }),

  library: new THREE.MeshStandardMaterial({
    color: 0xd7b98c
  }),

  canteen: new THREE.MeshStandardMaterial({
    color: 0xe5cfa9
  }),

  toilets: new THREE.MeshStandardMaterial({
    color: 0xbdd6dc
  }),

  direction: new THREE.MeshStandardMaterial({
    color: 0xd8c09c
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
    opacity: 0.65
  }),

  grass: new THREE.MeshStandardMaterial({
    color: 0x71a84a
  }),

  playground: new THREE.MeshStandardMaterial({
    color: 0xb89c77
  })
};

// =====================================================
// COLLISIONS
// =====================================================

const colliders = [];

function addCollider(mesh) {
  colliders.push(
    new THREE.Box3().setFromObject(mesh)
  );
}

// =====================================================
// OBJET GENERIQUE
// =====================================================

function box(
  x,
  y,
  z,
  w,
  h,
  d,
  material,
  collision = false
) {

  const object = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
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
// TERRAIN EXTERIEUR
// =====================================================

box(
  0, -0.12, 5,
  60, 0.2, 60,
  MAT.grass
);

// Cour
box(
  0, 0, 19,
  30, 0.1, 14,
  MAT.playground
);

// =====================================================
// BATIMENT
// =====================================================

// Dimensions principales
const buildingWidth = 30;
const buildingDepth = 24;

// Sol principal
box(
  0, 0.02, 0,
  buildingWidth,
  0.12,
  buildingDepth,
  MAT.floor
);

// =====================================================
// MURS EXTERIEURS
// =====================================================

// Mur arrière
box(
  0, 1.5, -12,
  30, 3, 0.35,
  MAT.wall,
  true
);

// Gauche
box(
  -15, 1.5, 0,
  0.35, 3, 24,
  MAT.wall,
  true
);

// Droite
box(
  15, 1.5, 0,
  0.35, 3, 24,
  MAT.wall,
  true
);

// Avant gauche
box(
  -9, 1.5, 12,
  12, 3, 0.35,
  MAT.wall,
  true
);

// Avant droit
box(
  9, 1.5, 12,
  12, 3, 0.35,
  MAT.wall,
  true
);

// =====================================================
// COULOIR CENTRAL
// =====================================================

box(
  0, 0.08, 0,
  30, 0.08, 3.5,
  MAT.corridor
);

// =====================================================
// MURS HORIZONTAUX AUTOUR DU COULOIR
// AVEC OUVERTURES POUR PORTES
// =====================================================

// Ligne supérieure
for (const x of [-13, -9, -5, -1, 3, 7, 11, 14]) {

  box(
    x,
    1.5,
    -1.75,
    2.2,
    3,
    0.25,
    MAT.wall,
    true
  );
}

// Ligne inférieure
for (const x of [-13, -9, -5, -1, 3, 7, 11, 14]) {

  box(
    x,
    1.5,
    1.75,
    2.2,
    3,
    0.25,
    MAT.wall,
    true
  );
}

// =====================================================
// SEPARATIONS VERTICALES DES PIECES
// =====================================================

// Partie nord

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
}

// Partie sud

for (const x of [-7.5, 0, 7.5]) {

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
// PORTES VISUELLES
// =====================================================

function door(x, z, rotation = 0) {

  const d = box(
    x,
    1.05,
    z,
    1.2,
    2.1,
    0.12,
    MAT.door,
    false
  );

  d.rotation.y = rotation;

  return d;
}

// Portes des différentes zones

door(-11.5, -1.7);
door(-4, -1.7);
door(4, -1.7);
door(11.5, -1.7);

door(-11.5, 1.7);
door(-4, 1.7);
door(4, 1.7);
door(11.5, 1.7);

// =====================================================
// BUREAU ELEVE
// =====================================================

function studentDesk(x, z, rotation = 0) {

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
        new THREE.BoxGeometry(
          0.07,
          0.7,
          0.07
        ),
        MAT.wood
      );

      leg.position.set(
        px,
        0.35,
        pz
      );

      group.add(leg);
    }
  }

  const chair = new THREE.Mesh(
    new THREE.BoxGeometry(
      0.48,
      0.45,
      0.48
    ),
    MAT.chair
  );

  chair.position.set(
    0,
    0.28,
    0.75
  );

  group.add(chair);

  group.position.set(x, 0, z);

  group.rotation.y = rotation;

  scene.add(group);
}

// =====================================================
// CLASSES
// =====================================================

function createClassroom(
  centerX,
  centerZ,
  rowsDirection = 1
) {

  for (let row = 0; row < 3; row++) {

    for (let col = 0; col < 3; col++) {

      const x =
        centerX - 2 + col * 2;

      const z =
        centerZ +
        rowsDirection *
        (-2 + row * 2);

      studentDesk(x, z);
    }
  }

  // Tableau
  box(
    centerX,
    1.65,
    centerZ - rowsDirection * 4.5,
    3.8,
    1.2,
    0.12,
    MAT.board
  );

  // Bureau professeur
  box(
    centerX + 2.2,
    0.6,
    centerZ - rowsDirection * 3.3,
    1.8,
    1.1,
    0.8,
    MAT.wood,
    true
  );
}

// Classe 3
createClassroom(
  -11.2,
  -7,
  1
);

// Classe 4
createClassroom(
  11.2,
  -7,
  1
);

// Classe 1
createClassroom(
  -11.2,
  7,
  -1
);

// Classe 2
createClassroom(
  11.2,
  7,
  -1
);

// =====================================================
// BIBLIOTHEQUE
// ==========================================