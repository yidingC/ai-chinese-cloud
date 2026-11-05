import * as THREE from "three";
import {
  addSphere,
  addCylinder,
  addRoundedBox,
  matte,
  physical,
  makeClothTexture,
  roundedBox,
  createContactShadow,
  COLORS
} from "./materials.js";

const makeFaceMaterial = (color) =>
  physical(color, { roughness: 0.72, sheen: 0.22, sheenColor: 0xf2c7a3 });

const makeHairMaterial = (color) =>
  physical(color, { roughness: 0.58, sheen: 0.35, sheenColor: 0xf5e1cb });

const addEye = (parent, x, y, z, dark) => {
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(x, y, z);
  parent.add(eyeGroup);

  const white = new THREE.Mesh(
    new THREE.SphereGeometry(0.059, 20, 12),
    physical("#f7f1e8", { roughness: 0.35 })
  );
  white.scale.set(1, 0.66, 0.34);
  eyeGroup.add(white);

  const iris = new THREE.Mesh(
    new THREE.SphereGeometry(0.029, 18, 12),
    physical(dark, { roughness: 0.25 })
  );
  iris.position.z = 0.045;
  iris.scale.set(0.9, 1.05, 0.4);
  eyeGroup.add(iris);

  const glint = new THREE.Mesh(
    new THREE.SphereGeometry(0.008, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#fffdf4" })
  );
  glint.position.set(-0.009, 0.009, 0.058);
  eyeGroup.add(glint);
  return eyeGroup;
};

const makeMouth = (parent, skinMaterial, lipColor) => {
  const mouth = new THREE.Group();
  mouth.position.set(0, -0.03, 0.322);
  parent.add(mouth);

  const lips = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 20, 10),
    physical(lipColor, { roughness: 0.54 })
  );
  lips.scale.set(1.05, 0.2, 0.24);
  mouth.add(lips);

  const opening = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.023, 0.045, 3, 8),
    matte("#4d2d2b", { roughness: 0.7 })
  );
  opening.rotation.z = Math.PI / 2;
  opening.position.z = 0.008;
  opening.scale.set(1, 0.16, 0.5);
  opening.userData.isMouthOpening = true;
  mouth.add(opening);
  return { mouth, lips, opening };
};

const addArm = (parent, side, profile) => {
  const sleeveMaterial = profile.sleeveMaterial ?? profile.shirtMaterial;
  const skinMaterial = profile.skinMaterial;
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.405, 1.96, 0);
  parent.add(shoulder);

  const shoulderCap = addSphere(
    shoulder,
    0.13,
    sleeveMaterial,
    [0, -0.01, 0],
    18,
    12
  );
  shoulderCap.scale.set(1, 0.84, 0.95);

  const upper = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.096, 0.32, 6, 14),
    sleeveMaterial
  );
  upper.position.y = -0.255;
  upper.castShadow = true;
  shoulder.add(upper);

  const elbow = new THREE.Group();
  elbow.position.y = -0.51;
  shoulder.add(elbow);

  const lower = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.074, profile.longSleeves ? 0.27 : 0.23, 6, 14),
    profile.longSleeves ? sleeveMaterial : skinMaterial
  );
  lower.position.y = -0.205;
  lower.castShadow = true;
  elbow.add(lower);

  const cuff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.075, 0.075, 16),
    profile.longSleeves ? sleeveMaterial : skinMaterial
  );
  cuff.position.y = -0.39;
  cuff.castShadow = true;
  elbow.add(cuff);

  const hand = new THREE.Group();
  hand.position.y = -0.48;
  elbow.add(hand);
  const palm = addSphere(hand, 0.089, skinMaterial, [0, 0, 0], 16, 12);
  palm.scale.set(0.9, 1.22, 0.7);
  for (let finger = 0; finger < 4; finger += 1) {
    const digit = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.014, 0.08, 3, 8),
      skinMaterial
    );
    digit.position.set((finger - 1.5) * 0.031, -0.11, 0.01);
    digit.rotation.z = (finger - 1.5) * 0.035;
    hand.add(digit);
  }

  shoulder.rotation.z = side * 0.07;
  shoulder.rotation.x = -0.05;
  elbow.rotation.x = -0.08;
  return { shoulder, elbow, hand, baseZ: shoulder.rotation.z, side };
};

const addLeg = (parent, side, profile) => {
  const leg = new THREE.Group();
  leg.position.set(side * 0.19, 1.14, 0);
  parent.add(leg);

  const thigh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.125, 0.38, 6, 14),
    profile.pantsMaterial
  );
  thigh.position.y = -0.31;
  thigh.castShadow = true;
  leg.add(thigh);

  const knee = new THREE.Group();
  knee.position.y = -0.63;
  leg.add(knee);

  const calf = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.095, 0.36, 6, 14),
    profile.pantsMaterial
  );
  calf.position.y = -0.25;
  calf.castShadow = true;
  knee.add(calf);

  const shoe = new THREE.Mesh(
    roundedBox(0.19, 0.115, 0.36, 0.05, 3),
    profile.shoeMaterial
  );
  shoe.position.set(0, -0.51, 0.09);
  shoe.castShadow = true;
  knee.add(shoe);

  const sole = new THREE.Mesh(
    roundedBox(0.195, 0.035, 0.37, 0.02, 2),
    matte("#3e3a33", { roughness: 0.9 })
  );
  sole.position.set(0, -0.565, 0.09);
  knee.add(sole);

  leg.rotation.z = side * 0.012;
  return { leg, knee, shoe };
};

const addHair = (head, profile) => {
  const hairMaterial = profile.hairMaterial;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.345, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.44),
    hairMaterial
  );
  cap.scale.set(1.02, 1.06, 1.03);
  cap.position.y = 0.25;
  cap.rotation.x = -0.06;
  cap.castShadow = true;
  head.add(cap);

  if (profile.hairStyle === "bun") {
    const bun = addSphere(head, 0.16, hairMaterial, [0, 0.33, -0.28], 20, 16);
    bun.scale.set(1, 0.94, 0.9);
    const tie = new THREE.Mesh(
      new THREE.TorusGeometry(0.12, 0.018, 8, 28),
      matte("#80533b", { roughness: 0.65 })
    );
    tie.position.set(0, 0.33, -0.26);
    tie.rotation.x = Math.PI / 2;
    head.add(tie);
  }

  if (profile.hairStyle === "bob" || profile.hairStyle === "wavy") {
    const back = addSphere(head, 0.31, hairMaterial, [0, 0.03, -0.11], 24, 18);
    back.scale.set(1.04, 1.35, 0.75);
    for (const side of [-1, 1]) {
      const lock = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.1, 0.28, 6, 14),
        hairMaterial
      );
      lock.position.set(side * 0.29, -0.08, 0.12);
      lock.rotation.z = side * 0.2;
      lock.scale.set(0.9, 1, 0.65);
      lock.castShadow = true;
      head.add(lock);
    }
  }

  if (profile.hairStyle === "short" || profile.hairStyle === "crop") {
    const back = addSphere(head, 0.245, hairMaterial, [0, 0.08, -0.16], 20, 14);
    back.scale.set(1.12, 1.1, 0.8);
  }

  if (profile.hairStyle === "curls") {
    for (let index = 0; index < 9; index += 1) {
      const angle = (index / 9) * Math.PI * 2;
      const curl = addSphere(
        head,
        0.105,
        hairMaterial,
        [Math.cos(angle) * 0.27, 0.22 + Math.sin(angle) * 0.08, -0.17],
        14,
        10
      );
      curl.scale.set(1.1, 1, 1.1);
    }
  }

  if (profile.hairHighlight) {
    const highlight = new THREE.Mesh(
      new THREE.TorusGeometry(0.27, 0.018, 6, 30, Math.PI * 0.8),
      matte(profile.hairHighlight, { roughness: 0.55 })
    );
    highlight.position.set(0, 0.32, 0.05);
    highlight.rotation.set(Math.PI / 2.3, 0.1, 0.25);
    head.add(highlight);
  }
};

export const createPerson = (profile) => {
  const root = new THREE.Group();
  root.name = `person-${profile.id}`;
  const rig = new THREE.Group();
  root.add(rig);

  const skinMaterial = makeFaceMaterial(profile.skin);
  const hairMaterial = makeHairMaterial(profile.hair);
  const pantsMaterial = physical(profile.pants, {
    roughness: 0.88,
    map: makeClothTexture(profile.pants)
  });
  const shirtMaterial = physical(profile.shirt, {
    roughness: 0.86,
    map: makeClothTexture(profile.shirt)
  });
  const shoeMaterial = physical(profile.shoes ?? "#413a31", {
    roughness: 0.42,
    clearcoat: 0.1
  });
  const accessoryMaterial = physical(profile.accessory ?? "#d9c7a4", {
    roughness: 0.7
  });
  const shirtTexture = makeClothTexture(profile.shirt);

  const profileMaterials = {
    ...profile,
    skinMaterial,
    hairMaterial,
    shirtMaterial,
    pantsMaterial,
    shoeMaterial,
    accessoryMaterial,
    sleeveMaterial: profile.sleeveColor
      ? physical(profile.sleeveColor, {
          roughness: 0.82,
          map: makeClothTexture(profile.sleeveColor)
        })
      : shirtMaterial,
    longSleeves: profile.longSleeves ?? true
  };

  for (const side of [-1, 1]) {
    addLeg(rig, side, profileMaterials);
  }

  const hips = new THREE.Mesh(
    roundedBox(0.52, 0.28, 0.36, 0.13, 3),
    profileMaterials.pantsMaterial
  );
  hips.position.y = 1.18;
  hips.castShadow = true;
  rig.add(hips);

  if (profile.skirt) {
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.37, 0.52, 0.62, 24, 1, true),
      physical(profile.skirtColor ?? profile.shirt, {
        roughness: 0.9,
        side: THREE.DoubleSide,
        map: makeClothTexture(profile.skirtColor ?? profile.shirt)
      })
    );
    skirt.position.y = 0.98;
    skirt.castShadow = true;
    rig.add(skirt);
  }

  const torso = new THREE.Group();
  torso.position.y = 1.49;
  rig.add(torso);

  const chest = new THREE.Mesh(
    roundedBox(0.67, 0.9, 0.39, 0.18, 4),
    profileMaterials.shirtMaterial
  );
  chest.position.y = 0.43;
  chest.scale.set(1, 1, 1 - (profile.slim ?? 0.05));
  chest.castShadow = true;
  torso.add(chest);

  if (profile.coat) {
    const coatMaterial = physical(profile.coatColor ?? profile.shirt, {
      roughness: 0.86,
      map: makeClothTexture(profile.coatColor ?? profile.shirt)
    });
    const leftPanel = new THREE.Mesh(roundedBox(0.3, 1.23, 0.42, 0.1, 3), coatMaterial);
    leftPanel.position.set(-0.23, 0.24, -0.01);
    leftPanel.rotation.z = 0.045;
    leftPanel.castShadow = true;
    torso.add(leftPanel);
    const rightPanel = leftPanel.clone();
    rightPanel.position.x = 0.23;
    rightPanel.rotation.z = -0.045;
    torso.add(rightPanel);

    for (const side of [-1, 1]) {
      const lapel = new THREE.Mesh(
        new THREE.ShapeGeometry(
          new THREE.Shape([
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.22 * side, 0.05),
            new THREE.Vector2(0.04 * side, 0.55),
            new THREE.Vector2(-0.02 * side, 0.23)
          ])
        ),
        physical(profile.lapelColor ?? "#f0e6d6", {
          roughness: 0.8,
          side: THREE.DoubleSide
        })
      );
      lapel.position.set(-0.17 * side, 0.42, 0.225);
      lapel.rotation.z = -0.25 * side;
      torso.add(lapel);
    }
  }

  if (profile.apron) {
    const apronMaterial = physical(profile.apronColor ?? "#516a58", {
      roughness: 0.86,
      map: makeClothTexture(profile.apronColor ?? "#516a58")
    });
    const apronShape = new THREE.Shape();
    apronShape.moveTo(-0.25, 0.72);
    apronShape.lineTo(0.25, 0.72);
    apronShape.lineTo(0.33, -0.52);
    apronShape.lineTo(-0.33, -0.52);
    apronShape.closePath();
    const apron = new THREE.Mesh(new THREE.ShapeGeometry(apronShape), apronMaterial);
    apron.position.set(0, 0.3, 0.225);
    apron.rotation.x = -0.02;
    apron.castShadow = true;
    torso.add(apron);
    for (const side of [-1, 1]) {
      const strap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.62, 8),
        apronMaterial
      );
      strap.position.set(side * 0.19, 0.86, 0.23);
      strap.rotation.z = side * 0.12;
      torso.add(strap);
    }
  }

  const neck = addCylinder(rig, 0.095, 0.11, 0.24, skinMaterial, [0, 2.28, 0], 16);
  neck.rotation.x = 0.02;

  const head = new THREE.Group();
  head.position.y = 2.53;
  rig.add(head);

  const face = addSphere(head, 0.34, skinMaterial, [0, 0.12, 0], 32, 24);
  face.scale.set(0.94, 1.1, 0.9);

  const jaw = addSphere(head, 0.235, skinMaterial, [0, -0.08, 0.06], 24, 16);
  jaw.scale.set(1.05, 0.9, 0.88);

  for (const side of [-1, 1]) {
    const ear = addSphere(head, 0.072, skinMaterial, [side * 0.314, 0.1, 0], 16, 12);
    ear.scale.set(0.55, 1, 0.72);
  }

  const leftEye = addEye(head, -0.115, 0.18, 0.285, profile.eyeColor ?? "#5a4735");
  const rightEye = addEye(head, 0.115, 0.18, 0.285, profile.eyeColor ?? "#5a4735");
  const eyes = new THREE.Group();
  head.add(eyes);
  eyes.add(leftEye, rightEye);

  const browMaterial = matte(profile.browColor ?? profile.hair, { roughness: 0.7 });
  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.1, 3, 8), browMaterial);
    brow.position.set(side * 0.115, 0.27, 0.292);
    brow.rotation.z = Math.PI / 2 - side * 0.12;
    head.add(brow);
  }

  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.047, 0.15, 12),
    skinMaterial
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.09, 0.315);
  head.add(nose);

  const { mouth, lips, opening } = makeMouth(
    head,
    skinMaterial,
    profile.lipColor ?? "#9b5a54"
  );

  addHair(head, profileMaterials);

  const leftArm = addArm(rig, -1, profileMaterials);
  const rightArm = addArm(rig, 1, profileMaterials);

  if (profile.bagStrap) {
    const strap = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.08, 0.035),
      physical(profile.bagStrap, { roughness: 0.55 })
    );
    strap.position.set(0.14, 1.61, 0.23);
    strap.rotation.z = -0.52;
    strap.castShadow = true;
    rig.add(strap);
  }

  if (profile.scarf) {
    const scarfMaterial = physical(profile.scarfColor ?? "#b4c4c9", {
      roughness: 0.95,
      map: makeClothTexture(profile.scarfColor ?? "#b4c4c9")
    });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.07, 10, 24), scarfMaterial);
    band.position.set(0, 2.31, 0.01);
    band.rotation.x = Math.PI / 2;
    band.scale.set(1.05, 0.7, 0.85);
    band.castShadow = true;
    rig.add(band);
    const tail = new THREE.Mesh(roundedBox(0.12, 0.5, 0.045, 0.025, 2), scarfMaterial);
    tail.position.set(-0.11, 1.94, 0.23);
    tail.rotation.z = 0.08;
    tail.castShadow = true;
    rig.add(tail);
  }

  if (profile.badge) {
    const badge = new THREE.Mesh(
      roundedBox(0.19, 0.13, 0.025, 0.025, 2),
      physical("#eee3c9", { roughness: 0.48 })
    );
    badge.position.set(0.24, 1.64, 0.225);
    badge.rotation.z = -0.06;
    rig.add(badge);
    const clip = new THREE.Mesh(
      new THREE.TorusGeometry(0.035, 0.008, 6, 16),
      matte("#9e8d70")
    );
    clip.position.set(0.24, 1.72, 0.24);
    rig.add(clip);
  }

  for (const side of [-1, 1]) {
    const button = addSphere(
      rig,
      0.018,
      matte("#c6b28d", { roughness: 0.3, metalness: 0.2 }),
      [0, 1.45 - (side + 1) * 0.08, 0.222],
      10,
      8
    );
    button.scale.z = 0.35;
  }

  const hairline = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.014, 6, 34, Math.PI),
    hairMaterial
  );
  hairline.position.set(0, 0.33, 0.19);
  hairline.rotation.set(0.17, 0, 0);
  head.add(hairline);

  const shadow = createContactShadow(1.2, 0.82, 0.24);
  shadow.position.y = 0.008;
  root.add(shadow);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.36, 0.45, 48),
    new THREE.MeshBasicMaterial({
      color: "#e5b44e",
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.018;
  root.add(ring);

  root.scale.setScalar(profile.scale ?? 1.05);
  root.userData.characterId = profile.id;
  root.userData.person = true;
  root.traverse((child) => {
    child.userData.characterId = profile.id;
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const hitboxMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  hitboxMaterial.colorWrite = false;
  const hitbox = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.54, 1.9, 5, 14),
    hitboxMaterial
  );
  hitbox.position.y = 1.5;
  hitbox.castShadow = false;
  hitbox.receiveShadow = false;
  hitbox.userData.characterId = profile.id;
  hitbox.userData.isHitArea = true;
  root.add(hitbox);

  const phase = (profile.id.charCodeAt(0) % 10) * 0.37;
  let talking = false;
  let active = false;
  const baseHeadYaw = profile.headYaw ?? 0;
  const baseHeadTilt = profile.headTilt ?? -0.1;

  const person = {
    id: profile.id,
    root,
    rig,
    head,
    eyes,
    mouth: opening,
    profile,
    setTalking(value) {
      talking = value;
    },
    setActive(value) {
      active = value;
      ring.material.opacity = value ? 0.92 : 0;
    },
    setPose(pose = {}) {
      if (pose.rightArmX !== undefined) rightArm.shoulder.rotation.x = pose.rightArmX;
      if (pose.leftArmX !== undefined) leftArm.shoulder.rotation.x = pose.leftArmX;
      if (pose.rightArmZ !== undefined) rightArm.shoulder.rotation.z = pose.rightArmZ;
      if (pose.leftArmZ !== undefined) leftArm.shoulder.rotation.z = pose.leftArmZ;
      if (pose.rightElbowX !== undefined) rightArm.elbow.rotation.x = pose.rightElbowX;
      if (pose.leftElbowX !== undefined) leftArm.elbow.rotation.x = pose.leftElbowX;
    },
    update(time, delta) {
      const breathe = Math.sin(time * 1.45 + phase) * 0.009;
      torso.rotation.z = Math.sin(time * 0.45 + phase) * 0.006;
      chest.scale.y = 1 + breathe;
      head.rotation.y =
        baseHeadYaw + Math.sin(time * 0.5 + phase) * 0.045 + (talking ? -0.06 : 0);
      head.rotation.x = baseHeadTilt + Math.sin(time * 0.38 + phase) * 0.014 + (talking ? -0.025 : 0);
      head.rotation.z = talking ? Math.sin(time * 2.4) * 0.028 : 0;

      const blinkCycle = (time + phase * 4.1) % 5.4;
      const blink = blinkCycle > 5.18 && blinkCycle < 5.32;
      eyes.scale.y = blink ? 0.12 : 1;

      if (talking) {
        opening.scale.y = 0.2 + Math.abs(Math.sin(time * 11.5)) * 0.82;
        lips.scale.y = 0.18 + Math.abs(Math.sin(time * 11.5)) * 0.16;
        rightArm.shoulder.rotation.x = -0.26 + Math.sin(time * 2.7) * 0.08;
        rightArm.shoulder.rotation.z = rightArm.baseZ + 0.12;
        rightArm.elbow.rotation.x = -0.62;
      } else {
        opening.scale.y += (0.16 - opening.scale.y) * Math.min(1, delta * 8);
        lips.scale.y += (0.2 - lips.scale.y) * Math.min(1, delta * 8);
        rightArm.shoulder.rotation.x +=
          (-0.05 - rightArm.shoulder.rotation.x) * Math.min(1, delta * 4);
        rightArm.shoulder.rotation.z +=
          (rightArm.baseZ - rightArm.shoulder.rotation.z) * Math.min(1, delta * 4);
        rightArm.elbow.rotation.x +=
          (-0.08 - rightArm.elbow.rotation.x) * Math.min(1, delta * 4);
      }

      leftArm.shoulder.rotation.x = -0.05 + Math.sin(time * 1.2 + phase) * 0.012;
      ring.material.opacity = active ? 0.72 + Math.sin(time * 2.2) * 0.18 : 0;
    }
  };

  return person;
};
