import * as THREE from "three";
import {
  addCylinder,
  addRoundedBox,
  addSphere,
  createContactShadow,
  makeCanvasTexture,
  makeClothTexture,
  makeLabelMesh,
  makePaperTexture,
  makeTextTexture,
  matte,
  physical,
  roundRect,
  roundedBox
} from "./materials.js";

export const addLabel = (
  parent,
  {
    width = 2,
    height = 1,
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    ...textureOptions
  }
) => {
  const texture = makeTextTexture(textureOptions);
  const mesh = makeLabelMesh(width, height, texture);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  parent.add(mesh);
  return mesh;
};

export const addPaper = (
  parent,
  size,
  color = "#f3ead8",
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  options = {}
) => {
  const mesh = addRoundedBox(
    parent,
    [size[0], size[1], size[2] ?? 0.03],
    physical(color, {
      roughness: 0.92,
      side: THREE.DoubleSide,
      map: options.texture ?? null
    }),
    position,
    options.radius ?? 0.02
  );
  mesh.rotation.set(...rotation);
  return mesh;
};

export const addFoldSupport = (parent, width, height, z, color = "#c8b89e") => {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const support = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    physical(color, { roughness: 0.94, side: THREE.DoubleSide })
  );
  support.rotation.x = 0.23;
  support.position.set(0, 0.05, z);
  support.castShadow = true;
  parent.add(support);
  return support;
};

export const createPlant = (parent, position, scale = 1, potColor = "#9a684b") => {
  const plant = new THREE.Group();
  plant.position.set(...position);
  parent.add(plant);

  const pot = addCylinder(
    plant,
    0.25,
    0.32,
    0.45,
    physical(potColor, { roughness: 0.86 }),
    [0, 0.23, 0],
    20
  );
  pot.scale.x = 1.1;
  const rim = addCylinder(
    plant,
    0.31,
    0.31,
    0.08,
    physical(potColor, { roughness: 0.76 }),
    [0, 0.45, 0],
    20
  );
  rim.scale.x = 1.1;

  const leafMaterial = physical("#496a4d", {
    roughness: 0.8,
    side: THREE.DoubleSide
  });
  const leafDark = physical("#38533f", {
    roughness: 0.82,
    side: THREE.DoubleSide
  });
  for (let index = 0; index < 7; index += 1) {
    const angle = (index / 7) * Math.PI * 2;
    const height = 0.65 + (index % 3) * 0.26;
    const stem = addCylinder(
      plant,
      0.012,
      0.018,
      height,
      leafDark,
      [Math.cos(angle) * 0.11, 0.45 + height / 2, Math.sin(angle) * 0.11],
      8
    );
    stem.rotation.z = Math.cos(angle) * 0.2;
    stem.rotation.x = Math.sin(angle) * 0.2;
    const leaf = addSphere(
      plant,
      0.21,
      index % 2 === 0 ? leafMaterial : leafDark,
      [
        Math.cos(angle) * (0.24 + index * 0.018),
        0.48 + height,
        Math.sin(angle) * (0.24 + index * 0.018)
      ],
      16,
      10
    );
    leaf.scale.set(0.65, 1.4, 0.22);
    leaf.rotation.z = Math.cos(angle) * 0.7;
    leaf.rotation.x = Math.sin(angle) * 0.7;
  }
  plant.scale.setScalar(scale);
  return plant;
};

export const createCoffeeCup = (parent, position, scale = 1, cupColor = "#f2e7d3") => {
  const cup = new THREE.Group();
  cup.position.set(...position);
  parent.add(cup);
  const body = addCylinder(
    cup,
    0.12,
    0.09,
    0.22,
    physical(cupColor, { roughness: 0.36 }),
    [0, 0.11, 0],
    28
  );
  body.castShadow = true;
  const coffee = addCylinder(
    cup,
    0.098,
    0.098,
    0.006,
    physical("#5a3726", { roughness: 0.55 }),
    [0, 0.222, 0],
    24
  );
  coffee.castShadow = false;
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.018, 8, 24, Math.PI * 1.35),
    physical(cupColor, { roughness: 0.36 })
  );
  handle.position.set(0.12, 0.13, 0);
  handle.rotation.z = -Math.PI * 0.22;
  cup.add(handle);
  const saucer = addCylinder(
    cup,
    0.18,
    0.16,
    0.018,
    physical("#eee1cc", { roughness: 0.4 }),
    [0, 0.005, 0],
    28
  );
  saucer.scale.z = 0.86;
  cup.scale.setScalar(scale);
  return cup;
};

export const createCoffeeMachine = (parent, position, color = "#485c50") => {
  const machine = new THREE.Group();
  machine.position.set(...position);
  parent.add(machine);
  const bodyMaterial = physical(color, { roughness: 0.42, metalness: 0.22 });
  const chrome = physical("#b9ad95", { roughness: 0.28, metalness: 0.72 });
  const base = addRoundedBox(machine, [1.0, 1.05, 0.75], bodyMaterial, [0, 0.53, 0], 0.08);
  base.scale.z = 0.82;
  addRoundedBox(machine, [0.92, 0.12, 0.72], chrome, [0, 1.09, 0], 0.04);
  addRoundedBox(machine, [0.92, 0.3, 0.06], bodyMaterial, [0, 0.78, 0.39], 0.03);
  const groupHead = addCylinder(
    machine,
    0.13,
    0.16,
    0.24,
    chrome,
    [0, 0.44, 0.42],
    24
  );
  groupHead.rotation.x = Math.PI / 2.4;
  addCylinder(machine, 0.2, 0.22, 0.04, chrome, [0, 0.13, 0.4], 24);
  for (const side of [-1, 1]) {
    const knob = addCylinder(
      machine,
      0.035,
      0.035,
      0.05,
      physical("#d6b36b", { roughness: 0.35, metalness: 0.3 }),
      [side * 0.26, 0.74, 0.405],
      16
    );
    knob.rotation.x = Math.PI / 2;
  }
  const wand = addCylinder(machine, 0.025, 0.025, 0.42, chrome, [0.55, 0.55, 0.2], 10);
  wand.rotation.z = -0.35;
  return machine;
};

export const createBistroTable = (parent, position) => {
  const table = new THREE.Group();
  table.position.set(...position);
  parent.add(table);
  const wood = physical("#a77b56", { roughness: 0.68 });
  const top = addCylinder(table, 0.73, 0.73, 0.075, wood, [0, 1.15, 0], 40);
  top.scale.z = 0.9;
  addCylinder(table, 0.07, 0.08, 1.08, physical("#596056", { metalness: 0.35, roughness: 0.42 }), [0, 0.58, 0], 16);
  addCylinder(table, 0.36, 0.42, 0.045, physical("#596056", { metalness: 0.35, roughness: 0.42 }), [0, 0.05, 0], 24);
  const shadow = createContactShadow(1.5, 1.2, 0.18);
  shadow.position.set(0, 0.012, 0);
  table.add(shadow);
  return table;
};

export const createChair = (parent, position, rotation = 0, color = "#8f6a4e") => {
  const chair = new THREE.Group();
  chair.position.set(...position);
  chair.rotation.y = rotation;
  parent.add(chair);
  const wood = physical(color, { roughness: 0.8 });
  addRoundedBox(chair, [0.68, 0.8, 0.08], wood, [0, 1.28, -0.28], 0.04);
  for (const x of [-0.23, 0.23]) {
    addRoundedBox(chair, [0.07, 0.6, 0.07], wood, [x, 0.86, -0.22], 0.02);
  }
  addRoundedBox(chair, [0.75, 0.11, 0.72], wood, [0, 0.64, 0], 0.04);
  for (const x of [-0.28, 0.28]) {
    for (const z of [-0.26, 0.26]) {
      addRoundedBox(chair, [0.055, 0.66, 0.055], wood, [x, 0.31, z], 0.02);
    }
  }
  chair.rotation.y += rotation;
  return chair;
};

export const createSuitcase = (parent, position, { color = "#9d654b", scale = 1, carryOn = false } = {}) => {
  const suitcase = new THREE.Group();
  suitcase.position.set(...position);
  parent.add(suitcase);
  const shellMaterial = physical(color, {
    roughness: 0.62,
    clearcoat: 0.1
  });
  const w = carryOn ? 0.58 : 0.74;
  const h = carryOn ? 0.76 : 1.0;
  const d = carryOn ? 0.32 : 0.42;
  addRoundedBox(suitcase, [w, h, d], shellMaterial, [0, h / 2, 0], 0.12);
  const trim = physical("#574b3f", { roughness: 0.55 });
  addRoundedBox(suitcase, [w * 0.84, 0.04, d + 0.018], trim, [0, h * 0.68, 0], 0.015);
  addRoundedBox(suitcase, [w * 0.84, 0.04, d + 0.018], trim, [0, h * 0.34, 0], 0.015);
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(w * 0.23, 0.025, 8, 18, Math.PI),
    trim
  );
  handle.position.set(0, h + 0.06, 0);
  handle.rotation.z = 0;
  suitcase.add(handle);
  const wheelMaterial = physical("#342f2a", { roughness: 0.65 });
  for (const x of [-0.22, 0.22]) {
    const wheel = addCylinder(suitcase, 0.06, 0.06, 0.06, wheelMaterial, [x, 0.07, d / 2 + 0.02], 14);
    wheel.rotation.x = Math.PI / 2;
  }
  const tag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.15, 0.08),
    physical("#e7dbc6", { roughness: 0.8, side: THREE.DoubleSide })
  );
  tag.position.set(w * 0.35, h * 0.52, d / 2 + 0.01);
  tag.rotation.z = -0.12;
  suitcase.add(tag);
  suitcase.scale.setScalar(scale);
  return suitcase;
};

export const createClothingRack = (parent, position, rotation = 0) => {
  const rack = new THREE.Group();
  rack.position.set(...position);
  rack.rotation.y = rotation;
  parent.add(rack);
  const metal = physical("#776553", { roughness: 0.38, metalness: 0.52 });
  for (const x of [-0.95, 0.95]) {
    addCylinder(rack, 0.025, 0.025, 2.2, metal, [x, 1.1, 0], 12);
    addCylinder(rack, 0.21, 0.23, 0.04, physical("#4e4a42", { roughness: 0.8 }), [x, 0.03, 0], 18);
  }
  const bar = addCylinder(rack, 0.026, 0.026, 2.0, metal, [0, 2.16, 0], 14);
  bar.rotation.z = Math.PI / 2;
  const colors = ["#8a8468", "#b7a58d", "#7b5b4d", "#6d7b74", "#d2bea5"];
  for (let index = 0; index < 5; index += 1) {
    const x = -0.72 + index * 0.36;
    const hangerMaterial = physical("#8c7b65", { roughness: 0.45, metalness: 0.18 });
    const hook = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.012, 7, 16, Math.PI * 1.4),
      hangerMaterial
    );
    hook.position.set(x, 2.11, 0.01);
    hook.rotation.z = Math.PI * 0.2;
    rack.add(hook);
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.022, 0.026), hangerMaterial);
    shoulders.position.set(x, 2.01, 0.01);
    shoulders.rotation.z = 0.03;
    rack.add(shoulders);
    const garmentMaterial = physical(colors[index], {
      roughness: 0.9,
      side: THREE.DoubleSide,
      map: makeClothTexture(colors[index])
    });
    const garmentShape = new THREE.Shape();
    garmentShape.moveTo(-0.25, 0.1);
    garmentShape.lineTo(-0.43, -0.18);
    garmentShape.lineTo(-0.33, -0.33);
    garmentShape.lineTo(-0.22, -0.22);
    garmentShape.lineTo(-0.18, -0.82);
    garmentShape.lineTo(0.18, -0.82);
    garmentShape.lineTo(0.22, -0.22);
    garmentShape.lineTo(0.33, -0.33);
    garmentShape.lineTo(0.43, -0.18);
    garmentShape.lineTo(0.25, 0.1);
    garmentShape.quadraticCurveTo(0, 0.25, -0.25, 0.1);
    const garment = new THREE.Mesh(
      new THREE.ExtrudeGeometry(garmentShape, {
        depth: 0.028,
        bevelEnabled: true,
        bevelSegments: 1,
        bevelSize: 0.012,
        bevelThickness: 0.01,
        steps: 1
      }),
      garmentMaterial
    );
    garment.position.set(x, 2.02, 0);
    garment.castShadow = true;
    rack.add(garment);
  }
  return rack;
};

export const createGarment = (parent, position, color, rotation = 0) => {
  const material = physical(color, {
    roughness: 0.88,
    side: THREE.DoubleSide,
    map: makeClothTexture(color)
  });
  const shape = new THREE.Shape();
  shape.moveTo(-0.22, 0.15);
  shape.quadraticCurveTo(0, 0.28, 0.22, 0.15);
  shape.lineTo(0.42, -0.14);
  shape.lineTo(0.29, -0.27);
  shape.lineTo(0.22, -0.18);
  shape.lineTo(0.26, -0.98);
  shape.lineTo(-0.26, -0.98);
  shape.lineTo(-0.22, -0.18);
  shape.lineTo(-0.29, -0.27);
  shape.lineTo(-0.42, -0.14);
  shape.closePath();
  const mesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.01,
      bevelThickness: 0.01
    }),
    material
  );
  mesh.position.set(...position);
  mesh.rotation.y = rotation;
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
};

export const createMenuBoard = (parent, position, rotation = 0) => {
  const board = new THREE.Group();
  board.position.set(...position);
  board.rotation.y = rotation;
  parent.add(board);
  addRoundedBox(board, [1.75, 2.15, 0.08], physical("#3b3a31", { roughness: 0.8 }), [0, 0, 0], 0.04);
  const texture = makeCanvasTexture(900, 1100, (ctx, width, height) => {
    ctx.fillStyle = "#2f382f";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(236, 226, 200, 0.68)";
    ctx.lineWidth = 4;
    roundRect(ctx, 42, 42, width - 84, height - 84, 12);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2e7ce";
    ctx.font = "italic 40px Georgia";
    ctx.fillText("THE CORNER", width / 2, 128);
    ctx.font = "bold 66px Georgia";
    ctx.fillText("CAFÉ", width / 2, 203);
    ctx.font = "italic 26px Georgia";
    ctx.fillStyle = "#d7b978";
    ctx.fillText("— handwritten menu —", width / 2, 255);
    ctx.textAlign = "left";
    ctx.strokeStyle = "rgba(237, 223, 195, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(98, 312);
    ctx.lineTo(width - 98, 312);
    ctx.stroke();
    const items = [
      ["ESPRESSO", "3.0"],
      ["FLAT WHITE", "4.2"],
      ["OAT LATTE", "4.8"],
      ["FILTER", "3.5"],
      ["BLUEBERRY MUFFIN", "3.2"]
    ];
    items.forEach(([name, price], index) => {
      const y = 385 + index * 91;
      ctx.fillStyle = "rgba(244, 236, 214, 0.9)";
      ctx.font = "26px Georgia";
      ctx.fillText(name, 100, y);
      ctx.fillStyle = "#d9b96f";
      ctx.fillText(price, width - 158, y);
      ctx.strokeStyle = "rgba(238, 224, 198, 0.15)";
      ctx.beginPath();
      ctx.moveTo(100, y + 25);
      ctx.lineTo(width - 100, y + 25);
      ctx.stroke();
    });
    ctx.fillStyle = "#c9ab70";
    ctx.font = "italic 24px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("made slowly, with care", width / 2, 980);
  });
  const label = makeLabelMesh(1.53, 1.91, texture);
  label.position.z = 0.046;
  board.add(label);
  return board;
};

export const createFlightBoard = (parent, position, rotation = 0) => {
  const board = new THREE.Group();
  board.position.set(...position);
  board.rotation.y = rotation;
  parent.add(board);
  addRoundedBox(board, [2.45, 1.26, 0.09], physical("#2f3f49", { roughness: 0.7 }), [0, 0, 0], 0.03);
  const texture = makeCanvasTexture(1200, 620, (ctx, width, height) => {
    ctx.fillStyle = "#263840";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#e9d79f";
    ctx.font = "600 31px monospace";
    ctx.fillText("DEPARTURES", 52, 65);
    ctx.font = "500 22px monospace";
    ctx.fillStyle = "#9eb3b5";
    ctx.fillText("TIME     FLIGHT       DESTINATION       GATE", 52, 112);
    const rows = [
      ["09:40", "BA 214", "EDINBURGH", "07"],
      ["10:15", "BA 118", "LONDON", "18"],
      ["10:50", "AF 371", "PARIS", "12"],
      ["11:20", "KL 892", "AMSTERDAM", "04"]
    ];
    rows.forEach((row, index) => {
      const y = 182 + index * 93;
      ctx.fillStyle = index === 1 ? "#f1c86e" : "#d7ddd1";
      ctx.font = index === 1 ? "600 27px monospace" : "400 25px monospace";
      ctx.fillText(row[0], 52, y);
      ctx.fillText(row[1], 206, y);
      ctx.fillText(row[2], 416, y);
      ctx.fillText(row[3], 968, y);
      ctx.strokeStyle = "rgba(206, 220, 216, 0.14)";
      ctx.beginPath();
      ctx.moveTo(52, y + 30);
      ctx.lineTo(width - 52, y + 30);
      ctx.stroke();
    });
    ctx.fillStyle = "#7d9a9f";
    ctx.font = "18px monospace";
    ctx.fillText("GATE 18  •  BOARDING 10:15  •  ON TIME", 52, 584);
  });
  const label = makeLabelMesh(2.24, 1.12, texture);
  label.position.z = 0.052;
  board.add(label);
  return board;
};

export const createPurchaseSign = (parent, position, rotation = 0) => {
  const sign = new THREE.Group();
  sign.position.set(...position);
  sign.rotation.y = rotation;
  parent.add(sign);
  addRoundedBox(sign, [1.55, 0.75, 0.05], physical("#d8c9b3", { roughness: 0.88 }), [0, 0, 0], 0.03);
  const texture = makeTextTexture({
    width: 900,
    height: 430,
    background: "#ede3d3",
    eyebrow: "ATELIER NOTICE",
    title: "Alterations, included.",
    footer: "WITH PURCHASES OVER $50",
    color: "#5c4c3b",
    accent: "#94694e",
    titleSize: 62,
    padding: 65,
    border: true
  });
  const label = makeLabelMesh(1.42, 0.66, texture);
  label.position.z = 0.03;
  sign.add(label);
  return sign;
};

export const addFloor = (parent, width, depth, color = "#e9dbc5") => {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    physical(color, {
      roughness: 0.95,
      map: makePaperTexture(),
      side: THREE.DoubleSide
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.02;
  floor.receiveShadow = true;
  parent.add(floor);
  return floor;
};

export const addRug = (parent, width, depth, x, z, color) => {
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    physical(color, {
      roughness: 0.98,
      map: makePaperTexture(),
      side: THREE.DoubleSide
    })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(x, 0.031, z);
  rug.receiveShadow = true;
  parent.add(rug);
  return rug;
};
