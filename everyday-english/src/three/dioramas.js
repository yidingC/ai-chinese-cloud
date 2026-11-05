import * as THREE from "three";
import { createPerson } from "./people.js";
import {
  addFloor,
  addFoldSupport,
  addLabel,
  addPaper,
  addRug,
  createBistroTable,
  createChair,
  createClothingRack,
  createCoffeeCup,
  createCoffeeMachine,
  createFlightBoard,
  createGarment,
  createMenuBoard,
  createPlant,
  createPurchaseSign,
  createSuitcase
} from "./sceneKit.js";
import {
  addCylinder,
  addRoundedBox,
  addSphere,
  makeCanvasTexture,
  makeClothTexture,
  makePaperTexture,
  makeTextTexture,
  matte,
  physical,
  roundedBox
} from "./materials.js";

const PAPER = "#efe3cf";
const PAPER_LIGHT = "#f8f0e2";

const addWall = (parent, width, height, color, position = [0, 0, 0], rotation = [0, 0, 0]) => {
  const material = physical(color, {
    roughness: 0.94,
    map: makePaperTexture()
  });
  const wall = new THREE.Mesh(roundedBox(width, height, 0.13, 0.035, 2), material);
  wall.position.set(...position);
  wall.rotation.set(...rotation);
  wall.castShadow = true;
  wall.receiveShadow = true;
  parent.add(wall);
  return wall;
};

const createStageShell = ({ floorColor, wallpaperColor, accent, sceneNumber, sceneLabel }) => {
  const root = new THREE.Group();
  const baseGroup = new THREE.Group();
  const backGroup = new THREE.Group();
  const propsGroup = new THREE.Group();
  const peopleGroup = new THREE.Group();
  root.add(baseGroup, backGroup, propsGroup, peopleGroup);

  addFloor(baseGroup, 7.9, 5.25, PAPER);
  addRug(baseGroup, 6.65, 4.12, 0.02, 0.05, floorColor);

  const backdrop = addWall(backGroup, 6.55, 4.5, wallpaperColor, [0, 2.18, -2.44]);
  backdrop.rotation.x = -0.03;
  addFoldSupport(backGroup, 5.9, 1.15, -2.62, "#baaa8f");
  addPaper(backGroup, [6.55, 0.15, 0.18], accent, [0, 4.46, -2.39]);
  addPaper(backGroup, [6.55, 0.1, 0.2], "#b4a28a", [0, 0.08, -2.39]);

  for (const side of [-1, 1]) {
    const wing = addWall(
      backGroup,
      1.55,
      3.85,
      wallpaperColor,
      [side * 3.04, 1.94, -1.38],
      [0, side * 0.72, 0]
    );
    wing.castShadow = true;
    addPaper(backGroup, [1.55, 0.12, 0.15], accent, [side * 3.04, 3.88, -1.38], [0, side * 0.72, 0]);
  }

  const plate = addLabel(backGroup, {
    width: 0.95,
    height: 0.34,
    position: [0, 3.86, -2.31],
    background: "#e9ddc6",
    eyebrow: "",
    title: `${sceneNumber}  /  ${sceneLabel}`,
    titleSize: 40,
    lineSize: 20,
    color: "#4a5047",
    accent,
    padding: 65,
    border: true
  });
  plate.material.transparent = true;

  return { root, baseGroup, backGroup, propsGroup, peopleGroup, accent };
};

const createCafeWindow = (parent) => {
  const texture = makeCanvasTexture(900, 800, (ctx, width, height) => {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#ccd9d2");
    sky.addColorStop(0.64, "#e7ddc9");
    sky.addColorStop(1, "#cbb79f");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(100, 119, 104, 0.31)";
    ctx.beginPath();
    ctx.moveTo(0, 490);
    ctx.lineTo(130, 450);
    ctx.lineTo(270, 500);
    ctx.lineTo(405, 430);
    ctx.lineTo(550, 485);
    ctx.lineTo(750, 420);
    ctx.lineTo(900, 470);
    ctx.lineTo(900, 800);
    ctx.lineTo(0, 800);
    ctx.fill();
    ctx.fillStyle = "rgba(74, 89, 75, 0.32)";
    const buildings = [
      [55, 310, 180, 420],
      [270, 370, 150, 330],
      [460, 280, 200, 440],
      [710, 350, 145, 330]
    ];
    buildings.forEach(([x, y, w, h]) => {
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "rgba(241, 228, 201, 0.38)";
      for (let wy = y + 35; wy < y + h - 30; wy += 65) {
        for (let wx = x + 25; wx < x + w - 20; wx += 55) {
          ctx.fillRect(wx, wy, 23, 32);
        }
      }
      ctx.fillStyle = "rgba(74, 89, 75, 0.32)";
    });
    ctx.strokeStyle = "rgba(246, 236, 216, 0.75)";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(width / 2, height * 0.77, 245, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "rgba(241, 233, 216, 0.18)";
    ctx.fillRect(0, 0, width, 60);
  });
  const opening = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 2.85),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.92 })
  );
  opening.position.set(-1.75, 2.72, -2.34);
  parent.add(opening);

  const frameMaterial = physical("#b49a75", { roughness: 0.55 });
  for (const x of [-1.76]) {
    addRoundedBox(parent, [2.48, 0.1, 0.11], frameMaterial, [x, 4.18, -2.24], 0.02);
    addRoundedBox(parent, [2.48, 0.1, 0.11], frameMaterial, [x, 1.29, -2.24], 0.02);
    for (const side of [-1, 1]) {
      addRoundedBox(parent, [0.1, 2.98, 0.11], frameMaterial, [x + side * 1.19, 2.73, -2.24], 0.02);
    }
    addRoundedBox(parent, [0.08, 2.55, 0.08], frameMaterial, [x, 2.72, -2.23], 0.02);
    addRoundedBox(parent, [2.2, 0.08, 0.08], frameMaterial, [x, 2.72, -2.23], 0.02);
  }
  return opening;
};

const createShelf = (parent, position, width = 1.7) => {
  const shelf = new THREE.Group();
  shelf.position.set(...position);
  parent.add(shelf);
  const wood = physical("#9e7d5a", { roughness: 0.72 });
  addRoundedBox(shelf, [width, 0.09, 0.35], wood, [0, 0, 0], 0.025);
  for (let index = 0; index < 5; index += 1) {
    const book = new THREE.Group();
    const bookColor = ["#7d8870", "#ba8664", "#d2bc97", "#6c7b85", "#a87567"][index];
    const b = addRoundedBox(
      book,
      [0.16, 0.38 + (index % 3) * 0.08, 0.23],
      physical(bookColor, { roughness: 0.82 }),
      [0, 0.23, 0],
      0.012
    );
    book.position.set(-width * 0.38 + index * 0.19, 0.045, 0);
    book.rotation.z = (index % 2 === 0 ? -1 : 1) * 0.03;
    shelf.add(book);
  }
  return shelf;
};

const addCounter = (parent, { width = 1.0, depth = 2.1, height = 1.06, x = 1.0, z = -0.1, color = "#6f7f6b", topColor = "#b18b64" }) => {
  const counter = new THREE.Group();
  counter.position.set(x, 0, z);
  parent.add(counter);
  addRoundedBox(counter, [width, 0.9, depth], physical(color, { roughness: 0.8 }), [0, 0.45, 0], 0.035);
  addRoundedBox(counter, [width + 0.18, 0.09, depth + 0.14], physical(topColor, { roughness: 0.55 }), [0, 0.94, 0], 0.03);
  addRoundedBox(counter, [0.07, 0.68, depth - 0.1], physical("#5a523f", { roughness: 0.65 }), [width * 0.34, 0.43, 0], 0.015);
  for (let index = 0; index < 3; index += 1) {
    addRoundedBox(
      counter,
      [0.16, 0.05, 0.05],
      physical("#c7b18e", { metalness: 0.3, roughness: 0.35 }),
      [width * 0.37, 0.46 + index * 0.16, 0.37],
      0.01
    );
  }
  return counter;
};

const createCafeScene = () => {
  const stage = createStageShell({
    floorColor: "#b6c1ac",
    wallpaperColor: "#deceb8",
    accent: "#b86e3f",
    sceneNumber: "01",
    sceneLabel: "THE CORNER CAFÉ"
  });
  const { backGroup, propsGroup, peopleGroup } = stage;

  createCafeWindow(backGroup);
  const menu = createMenuBoard(backGroup, [0.56, 2.85, -2.31]);
  menu.rotation.y = -0.05;
  createShelf(propsGroup, [-2.48, 2.3, -2.13], 1.35);
  createShelf(propsGroup, [-2.48, 1.7, -2.13], 1.35);

  const awning = new THREE.Group();
  propsGroup.add(awning);
  const awningMaterial = physical("#a9654d", {
    roughness: 0.92,
    side: THREE.DoubleSide,
    map: makeClothTexture("#a9654d")
  });
  const stripeMaterial = physical("#e8d9c2", {
    roughness: 0.94,
    side: THREE.DoubleSide
  });
  for (let index = 0; index < 9; index += 1) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.07, 0.86),
      index % 2 === 0 ? awningMaterial : stripeMaterial
    );
    strip.position.set(-1.12 + index * 0.28, 4.03, -2.12);
    strip.rotation.z = 0.01;
    strip.castShadow = true;
    awning.add(strip);
  }
  const awningValance = new THREE.Mesh(
    new THREE.PlaneGeometry(2.52, 0.32),
    new THREE.MeshStandardMaterial({
      map: makeCanvasTexture(700, 90, (ctx, width, height) => {
        for (let index = 0; index < 10; index += 1) {
          ctx.fillStyle = index % 2 === 0 ? "#a9654d" : "#e8d9c2";
          ctx.fillRect(index * (width / 10), 0, width / 10, height);
        }
      }),
      roughness: 0.9,
      side: THREE.DoubleSide
    })
  );
  awningValance.position.set(-1.76, 3.89, -1.73);
  awningValance.rotation.x = -0.12;
  awning.add(awningValance);

  const counter = addCounter(propsGroup, {
    width: 1.04,
    depth: 2.18,
    x: 1.04,
    z: -0.06,
    color: "#65775f",
    topColor: "#9d7652"
  });
  const machine = createCoffeeMachine(counter, [0.02, 0.99, -0.57], "#42584d");
  machine.rotation.y = 0.11;
  createCoffeeCup(counter, [0.22, 1.0, 0.35], 0.86);
  createCoffeeCup(counter, [0.18, 1.0, 0.58], 0.78, "#dfc7ab");

  const pastryCase = new THREE.Group();
  pastryCase.position.set(-0.19, 1.0, 0.67);
  counter.add(pastryCase);
  addRoundedBox(pastryCase, [0.68, 0.35, 0.58], new THREE.MeshPhysicalMaterial({
    color: "#d8e0d2",
    metalness: 0.1,
    roughness: 0.12,
    transparent: true,
    opacity: 0.38,
    transmission: 0.12
  }), [0, 0.17, 0], 0.04);
  addRoundedBox(pastryCase, [0.72, 0.04, 0.62], physical("#b28a63", { roughness: 0.5 }), [0, 0.015, 0], 0.01);
  for (let index = 0; index < 3; index += 1) {
    const pastry = addSphere(
      pastryCase,
      0.09,
      physical(index % 2 === 0 ? "#c8985e" : "#d2ad75", { roughness: 0.9 }),
      [-0.18 + index * 0.18, 0.08, 0],
      16,
      10
    );
    pastry.scale.set(1.2, 0.55, 0.8);
  }

  const openSign = addLabel(propsGroup, {
    width: 0.7,
    height: 0.4,
    position: [-1.98, 1.62, -2.19],
    background: "#e9dcc4",
    eyebrow: "THE",
    title: "OPEN",
    titleSize: 60,
    color: "#556252",
    accent: "#a16449",
    padding: 78,
    border: true
  });
  openSign.material.transparent = true;

  const table = createBistroTable(propsGroup, [-2.1, 0, 1.03]);
  table.rotation.y = -0.24;
  const chair = createChair(propsGroup, [-2.52, 0, 0.47], 0.8, "#896b4d");
  const chairTwo = createChair(propsGroup, [-1.58, 0, 1.2], -2.2, "#896b4d");
  chairTwo.scale.setScalar(0.92);
  table.add(createCoffeeCup(new THREE.Group(), [0, 1.2, 0], 0.8));

  createPlant(propsGroup, [2.38, 0, -1.74], 0.95, "#a77455");
  createPlant(propsGroup, [-2.76, 0, -1.88], 0.72, "#9f8061");

  const lamp = new THREE.Group();
  lamp.position.set(0.02, 4.06, -1.35);
  propsGroup.add(lamp);
  addCylinder(lamp, 0.025, 0.025, 0.65, physical("#6c6355", { metalness: 0.45, roughness: 0.4 }), [0, 0.3, 0], 10);
  const shade = addCylinder(
    lamp,
    0.15,
    0.34,
    0.3,
    physical("#c6985f", { roughness: 0.72, side: THREE.DoubleSide }),
    [0, 0.02, 0],
    28
  );
  shade.castShadow = false;

  const mia = createPerson({
    id: "mia",
    name: "Mia",
    skin: "#c9916f",
    hair: "#3b2925",
    hairStyle: "bob",
    eyeColor: "#4b3b2f",
    lipColor: "#9d5e59",
    shirt: "#e9dfce",
    coat: true,
    coatColor: "#b98e69",
    lapelColor: "#d8c9b4",
    pants: "#62675d",
    shoes: "#433a31",
    scarf: true,
    scarfColor: "#984f49",
    longSleeves: true,
    scale: 1.09
  });
  mia.root.position.set(-0.72, 0.04, 0.73);
  mia.root.rotation.y = 0.8;
  mia.setPose({ leftArmX: -0.24, rightArmX: -0.15, leftElbowX: -0.38 });
  peopleGroup.add(mia.root);

  const leo = createPerson({
    id: "leo",
    name: "Leo",
    skin: "#a76f50",
    hair: "#322723",
    hairStyle: "short",
    eyeColor: "#40302a",
    shirt: "#e4d4be",
    apron: true,
    apronColor: "#4e6655",
    pants: "#3d4a44",
    shoes: "#3b342f",
    longSleeves: true,
    scale: 1.08
  });
  leo.root.position.set(1.83, 0.04, 0.03);
  leo.root.rotation.y = -0.8;
  leo.setPose({ rightArmX: -0.12, rightElbowX: -0.3 });
  peopleGroup.add(leo.root);

  return {
    ...stage,
    characters: { mia, leo },
    focusPoint: new THREE.Vector3(0.15, 1.75, 0),
    cameraLift: 0.05
  };
};

const createAirportWindow = (parent) => {
  const sky = makeCanvasTexture(1400, 680, (ctx, width, height) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#dbe3df");
    gradient.addColorStop(0.52, "#c2d0ce");
    gradient.addColorStop(1, "#d8c9b5");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(111, 134, 133, 0.25)";
    ctx.beginPath();
    ctx.moveTo(0, 540);
    ctx.lineTo(250, 480);
    ctx.lineTo(400, 520);
    ctx.lineTo(610, 455);
    ctx.lineTo(820, 505);
    ctx.lineTo(1090, 466);
    ctx.lineTo(1400, 530);
    ctx.lineTo(1400, 680);
    ctx.lineTo(0, 680);
    ctx.fill();
    ctx.fillStyle = "rgba(242, 237, 220, 0.76)";
    ctx.beginPath();
    ctx.moveTo(560, 330);
    ctx.quadraticCurveTo(900, 280, 1240, 338);
    ctx.lineTo(1210, 365);
    ctx.quadraticCurveTo(900, 318, 600, 360);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(240, 232, 214, 0.7)";
    ctx.beginPath();
    ctx.moveTo(760, 300);
    ctx.lineTo(780, 235);
    ctx.lineTo(850, 300);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(83, 106, 108, 0.55)";
    ctx.lineWidth = 18;
    for (let x = 0; x <= width; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += 205) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(239, 227, 204, 0.45)";
    ctx.beginPath();
    ctx.arc(1140, 100, 70, 0, Math.PI * 2);
    ctx.fill();
  });
  const windowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.75),
    new THREE.MeshStandardMaterial({ map: sky, roughness: 0.5, metalness: 0.05 })
  );
  windowPlane.position.set(-1.28, 3.1, -2.34);
  parent.add(windowPlane);

  const frame = physical("#9b9c93", { roughness: 0.3, metalness: 0.5 });
  addRoundedBox(parent, [3.78, 0.08, 0.12], frame, [-1.28, 4.02, -2.25], 0.02);
  addRoundedBox(parent, [3.78, 0.08, 0.12], frame, [-1.28, 2.18, -2.25], 0.02);
  for (const x of [-3.1, -1.28, 0.54]) {
    addRoundedBox(parent, [0.075, 1.88, 0.12], frame, [x, 3.1, -2.25], 0.02);
  }
};

const createAirportScene = () => {
  const stage = createStageShell({
    floorColor: "#a7b9be",
    wallpaperColor: "#ddd7ca",
    accent: "#3f6481",
    sceneNumber: "02",
    sceneLabel: "GATE 18"
  });
  const { backGroup, propsGroup, peopleGroup } = stage;

  createAirportWindow(backGroup);
  const flightBoard = createFlightBoard(backGroup, [1.55, 3.75, -2.27]);
  flightBoard.rotation.y = 0.02;
  addLabel(backGroup, {
    width: 1.45,
    height: 0.56,
    position: [-1.38, 1.98, -2.2],
    background: "#f2e9d8",
    eyebrow: "INTERNATIONAL DEPARTURES",
    title: "CHECK-IN",
    titleSize: 62,
    color: "#394c58",
    accent: "#3f6481",
    padding: 58,
    border: true
  });

  for (const side of [-1, 1]) {
    const light = addSphere(
      backGroup,
      0.09,
      new THREE.MeshBasicMaterial({ color: "#efe6cc" }),
      [side * 1.92, 4.11, -2.14],
      16,
      10
    );
    light.castShadow = false;
  }

  const counter = addCounter(propsGroup, {
    width: 1.08,
    depth: 2.4,
    x: 1.08,
    z: -0.1,
    color: "#475d68",
    topColor: "#b6ac98"
  });
  addRoundedBox(counter, [0.76, 0.52, 0.42], physical("#3e4b50", { roughness: 0.55 }), [0.03, 1.24, -0.6], 0.05);
  addRoundedBox(counter, [0.58, 0.34, 0.025], physical("#26333a", { roughness: 0.18 }), [0.03, 1.29, -0.375], 0.02);
  addRoundedBox(counter, [0.2, 0.03, 0.3], physical("#9fa6a0", { roughness: 0.55 }), [0.03, 0.99, -0.13], 0.01);

  const scale = new THREE.Group();
  scale.position.set(-0.18, 0.97, 0.67);
  counter.add(scale);
  addRoundedBox(scale, [0.72, 0.05, 0.55], physical("#c1b7a5", { roughness: 0.54, metalness: 0.12 }), [0, 0.02, 0], 0.02);
  addRoundedBox(scale, [0.82, 0.12, 0.64], physical("#565f62", { roughness: 0.65 }), [0, 0.01, 0], 0.03);
  createSuitcase(scale, [0, 1.31, 0], { color: "#a56a4b", scale: 0.45 });
  const belt = addRoundedBox(
    propsGroup,
    [1.5, 0.09, 0.34],
    physical("#444d4d", { roughness: 0.6 }),
    [0.18, 0.14, 0.94],
    0.025
  );
  belt.rotation.z = 0.02;

  addLabel(propsGroup, {
    width: 0.8,
    height: 0.32,
    position: [0.1, 1.24, 0.49],
    rotation: [-Math.PI / 2, 0, 0],
    background: "#ded4c2",
    title: "BAG DROP",
    titleSize: 36,
    color: "#44505a",
    accent: "#3f6481",
    align: "center",
    padding: 44,
    border: true
  });

  createSuitcase(propsGroup, [-2.3, 0.03, 1.38], { color: "#89624d", scale: 1.0 });
  createSuitcase(propsGroup, [-1.82, 0.03, 1.7], { color: "#56626b", scale: 0.74, carryOn: true });
  createSuitcase(propsGroup, [2.37, 0.03, -1.8], { color: "#927256", scale: 0.8, carryOn: true });
  createPlant(propsGroup, [-2.72, 0, -1.82], 0.56, "#8d8c81");

  addLabel(backGroup, {
    width: 0.68,
    height: 0.92,
    position: [2.72, 2.25, -2.22],
    background: "#d9d3c4",
    eyebrow: "GATE",
    title: "18",
    titleSize: 104,
    color: "#354c59",
    accent: "#3f6481",
    align: "center",
    padding: 42,
    border: true
  });

  const amara = createPerson({
    id: "amara",
    name: "Amara",
    skin: "#81583d",
    hair: "#2b2320",
    hairStyle: "bun",
    eyeColor: "#3e2f26",
    lipColor: "#8f4c4a",
    shirt: "#dfe2df",
    sleeveColor: "#355b74",
    coat: true,
    coatColor: "#355b74",
    lapelColor: "#e7e2d6",
    pants: "#2e3f4b",
    shoes: "#2f3030",
    scarf: true,
    scarfColor: "#c2c7c1",
    badge: true,
    longSleeves: true,
    scale: 1.07
  });
  amara.root.position.set(1.82, 0.04, 0.06);
  amara.root.rotation.y = -0.8;
  amara.setPose({ rightArmX: -0.2, rightElbowX: -0.4 });
  peopleGroup.add(amara.root);

  const daniel = createPerson({
    id: "daniel",
    name: "Daniel",
    skin: "#d0a07d",
    hair: "#584331",
    hairStyle: "crop",
    eyeColor: "#4d5a54",
    shirt: "#b0c1c3",
    coat: true,
    coatColor: "#876547",
    lapelColor: "#bdaa8e",
    pants: "#536167",
    shoes: "#403730",
    bagStrap: "#5b4e3c",
    longSleeves: true,
    scale: 1.1
  });
  daniel.root.position.set(-0.72, 0.04, 0.8);
  daniel.root.rotation.y = 0.8;
  daniel.setPose({ leftArmX: -0.08, rightArmX: -0.18 });
  peopleGroup.add(daniel.root);

  return {
    ...stage,
    characters: { amara, daniel },
    focusPoint: new THREE.Vector3(0.1, 1.8, -0.05),
    cameraLift: 0.08
  };
};

const createBoutiqueBackdrop = (parent) => {
  const texture = makeCanvasTexture(1600, 1100, (ctx, width, height) => {
    ctx.fillStyle = "#ded2c0";
    ctx.fillRect(0, 0, width, height);
    for (let x = 0; x < width; x += 70) {
      ctx.strokeStyle = "rgba(116, 93, 67, 0.08)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 42) {
      ctx.strokeStyle = "rgba(92, 76, 57, 0.045)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(244, 236, 220, 0.48)";
    ctx.beginPath();
    ctx.arc(width * 0.74, 340, 315, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(116, 93, 67, 0.22)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(width * 0.74, 340, 314, 0, Math.PI * 2);
    ctx.stroke();
  });
  const wallpaper = new THREE.Mesh(
    new THREE.PlaneGeometry(6.45, 4.4),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.95 })
  );
  wallpaper.position.set(0, 2.17, -2.36);
  parent.add(wallpaper);
};

const createMirror = (parent, position, rotation = 0) => {
  const mirror = new THREE.Group();
  mirror.position.set(...position);
  mirror.rotation.y = rotation;
  parent.add(mirror);
  const frameMaterial = physical("#a27e58", { roughness: 0.45, metalness: 0.12 });
  addRoundedBox(mirror, [1.36, 2.6, 0.08], frameMaterial, [0, 0, 0], 0.18);
  const glassTexture = makeCanvasTexture(420, 800, (ctx, width, height) => {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#e4e9e1");
    grad.addColorStop(0.4, "#a9b8ad");
    grad.addColorStop(0.43, "#c9d4c9");
    grad.addColorStop(0.62, "#87958a");
    grad.addColorStop(1, "#d8ddd3");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(255,255,255,0.26)";
    ctx.beginPath();
    ctx.moveTo(30, 0);
    ctx.lineTo(155, 0);
    ctx.lineTo(300, height);
    ctx.lineTo(175, height);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(78, 87, 76, 0.2)";
    ctx.fillRect(0, height * 0.72, width, height * 0.28);
  });
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 2.38),
    new THREE.MeshPhysicalMaterial({
      map: glassTexture,
      roughness: 0.08,
      metalness: 0.7,
      clearcoat: 0.8
    })
  );
  glass.position.z = 0.046;
  mirror.add(glass);
  const standLeft = addCylinder(mirror, 0.03, 0.03, 1.6, frameMaterial, [-0.48, -1.98, -0.02], 10);
  standLeft.rotation.z = 0.18;
  const standRight = addCylinder(mirror, 0.03, 0.03, 1.6, frameMaterial, [0.48, -1.98, -0.02], 10);
  standRight.rotation.z = -0.18;
  return mirror;
};

const createBoutiqueScene = () => {
  const stage = createStageShell({
    floorColor: "#c3b7a7",
    wallpaperColor: "#dbcbb8",
    accent: "#78614e",
    sceneNumber: "03",
    sceneLabel: "THE ATELIER"
  });
  const { backGroup, propsGroup, peopleGroup } = stage;
  createBoutiqueBackdrop(backGroup);

  const sign = addLabel(backGroup, {
    width: 1.9,
    height: 0.72,
    position: [0.76, 3.66, -2.28],
    background: "rgba(238, 228, 213, 0.83)",
    eyebrow: "A SMALL WARDROBE",
    title: "The Atelier",
    titleSize: 76,
    subtitle: "linen · wool · good company",
    color: "#55493d",
    accent: "#8e6c52",
    padding: 62,
    border: true,
    align: "center"
  });
  sign.material.transparent = true;

  const rack = createClothingRack(propsGroup, [-2.08, 0.03, -0.99], 0.24);
  const rackTwo = createClothingRack(propsGroup, [0.24, 0.03, -1.92], -0.07);
  rackTwo.scale.setScalar(0.82);
  rackTwo.position.y = 0.03;
  rackTwo.rotation.y = 0.18;

  createMirror(propsGroup, [2.25, 1.5, -1.82], -0.14);
  createPlant(propsGroup, [2.85, 0, -0.6], 0.58, "#9b8067");

  const fittingRoom = new THREE.Group();
  fittingRoom.position.set(1.31, 0.04, -1.75);
  propsGroup.add(fittingRoom);
  addRoundedBox(fittingRoom, [1.28, 0.1, 0.1], physical("#7a6753", { roughness: 0.5 }), [0, 3.12, -0.14], 0.02);
  for (const side of [-1, 1]) {
    addCylinder(fittingRoom, 0.035, 0.035, 3.1, physical("#7a6753", { roughness: 0.5 }), [side * 0.59, 1.56, -0.12], 10);
    addCylinder(fittingRoom, 0.035, 0.035, 3.1, physical("#7a6753", { roughness: 0.5 }), [side * 0.59, 1.56, 0.48], 10);
  }
  for (let index = 0; index < 12; index += 1) {
    const fold = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.07, 2.9, 8),
      physical(index % 2 === 0 ? "#a9a08c" : "#bdb4a1", {
        roughness: 0.97,
        map: makeClothTexture(index % 2 === 0 ? "#a9a08c" : "#bdb4a1")
      })
    );
    fold.position.set(-0.52 + index * 0.095, 1.57, 0.22);
    fold.scale.z = 0.36;
    fold.castShadow = true;
    fittingRoom.add(fold);
  }
  addLabel(fittingRoom, {
    width: 0.54,
    height: 0.3,
    position: [0.31, 2.65, 0.3],
    background: "#e9dfcf",
    title: "FITTING",
    titleSize: 29,
    color: "#5b5043",
    accent: "#78614e",
    align: "center",
    padding: 35
  });

  const counter = addCounter(propsGroup, {
    width: 0.84,
    depth: 1.62,
    x: 1.74,
    z: 0.9,
    color: "#937960",
    topColor: "#c6ad8e"
  });
  addRoundedBox(counter, [0.36, 0.3, 0.3], physical("#49423a", { roughness: 0.5 }), [-0.05, 1.15, 0.32], 0.04);
  addRoundedBox(counter, [0.28, 0.2, 0.02], physical("#b9c3b4", { roughness: 0.2 }), [-0.05, 1.2, 0.47], 0.02);

  createCoffeeCup(counter, [0.22, 1.0, -0.25], 0.62, "#d9c6ad");

  const pedestal = new THREE.Group();
  pedestal.position.set(-2.8, 0.04, 1.53);
  propsGroup.add(pedestal);
  addCylinder(pedestal, 0.27, 0.34, 0.64, physical("#b29a7f", { roughness: 0.86 }), [0, 0.32, 0], 24);
  createGarment(pedestal, [0, 1.74, 0.05], "#8d795d", 0.35);
  createPurchaseSign(propsGroup, [2.62, 2.91, -1.9], -0.13);

  const elena = createPerson({
    id: "elena",
    name: "Elena",
    skin: "#d3a884",
    hair: "#4d382c",
    hairStyle: "wavy",
    eyeColor: "#495444",
    lipColor: "#a25d56",
    shirt: "#e0c8a5",
    coat: true,
    coatColor: "#74785d",
    lapelColor: "#ded0bb",
    pants: "#3f403a",
    shoes: "#3c352e",
    scarf: true,
    scarfColor: "#b98269",
    longSleeves: true,
    scale: 1.09
  });
  elena.root.position.set(-0.78, 0.04, 0.87);
  elena.root.rotation.y = 0.8;
  elena.setPose({ leftArmX: -0.3, leftElbowX: -0.6, rightArmX: -0.1 });
  peopleGroup.add(elena.root);

  const noah = createPerson({
    id: "noah",
    name: "Noah",
    skin: "#bb8667",
    hair: "#514335",
    hairStyle: "crop",
    eyeColor: "#4c3c30",
    shirt: "#d6c1a8",
    coat: true,
    coatColor: "#8d6858",
    lapelColor: "#f0e5d4",
    pants: "#544b42",
    shoes: "#352f2a",
    badge: true,
    longSleeves: true,
    scale: 1.08
  });
  noah.root.position.set(1.16, 0.04, 0.24);
  noah.root.rotation.y = -0.8;
  noah.setPose({ rightArmX: -0.25, rightElbowX: -0.58, leftArmX: -0.14 });
  peopleGroup.add(noah.root);

  return {
    ...stage,
    characters: { elena, noah },
    focusPoint: new THREE.Vector3(0.08, 1.7, -0.15),
    cameraLift: 0.02
  };
};

export const createDiorama = (sceneId) => {
  if (sceneId === "cafe") return createCafeScene();
  if (sceneId === "airport") return createAirportScene();
  if (sceneId === "boutique") return createBoutiqueScene();
  throw new Error(`Unknown scene: ${sceneId}`);
};
