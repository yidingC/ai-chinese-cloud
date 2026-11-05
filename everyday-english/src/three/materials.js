import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const COLORS = {
  ink: "#27312c",
  inkSoft: "#596258",
  cream: "#f5ecd9",
  paper: "#fbf4e6",
  mustard: "#d5a735",
  mustardDark: "#a97918",
  foxing: "#caa46c",
  sage: "#758b72",
  sageDark: "#4f6755",
  rose: "#a95d4b",
  burgundy: "#7f3943"
};

export const makeCanvasTexture = (width, height, draw, options = {}) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = options.colorSpace ?? THREE.SRGBColorSpace;
  texture.anisotropy = options.anisotropy ?? 8;
  if (options.repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(options.repeat[0], options.repeat[1]);
  }
  if (options.needsUpdate !== false) texture.needsUpdate = true;
  return texture;
};

const noise = (ctx, width, height, count, alpha = 0.035) => {
  for (let index = 0; index < count; index += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const size = Math.random() * 1.5 + 0.4;
    ctx.fillStyle =
      Math.random() > 0.5
        ? `rgba(70, 52, 32, ${alpha * Math.random()})`
        : `rgba(255, 255, 255, ${alpha * Math.random()})`;
    ctx.fillRect(x, y, size, size);
  }
};

export const makePaperTexture = () =>
  makeCanvasTexture(
    512,
    512,
    (ctx, width, height) => {
      ctx.fillStyle = "#f7efe0";
      ctx.fillRect(0, 0, width, height);
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "rgba(255,255,255,0.18)");
      gradient.addColorStop(0.55, "rgba(103,78,42,0.03)");
      gradient.addColorStop(1, "rgba(123,89,43,0.08)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      for (let y = 0; y < height; y += 5) {
        ctx.strokeStyle = `rgba(120, 86, 43, ${0.012 + Math.random() * 0.018})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(width * 0.3, y + 2, width * 0.7, y - 2, width, y + 1);
        ctx.stroke();
      }
      noise(ctx, width, height, 1400, 0.045);
    },
    { repeat: [2, 2] }
  );

export const makeWoodTexture = () =>
  makeCanvasTexture(
    1600,
    1200,
    (ctx, width, height) => {
      const base = ctx.createLinearGradient(0, 0, width, height);
      base.addColorStop(0, "#c4a47e");
      base.addColorStop(0.45, "#b89771");
      base.addColorStop(1, "#d0b18b");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, width, height);

      const plankHeight = height / 5;
      for (let plank = 0; plank < 5; plank += 1) {
        const y = plank * plankHeight;
        ctx.fillStyle =
          plank % 2 === 0 ? "rgba(89, 57, 30, 0.025)" : "rgba(255, 248, 230, 0.06)";
        ctx.fillRect(0, y, width, plankHeight);
        ctx.strokeStyle = "rgba(84, 55, 29, 0.22)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(width * 0.3, y + 3, width * 0.7, y - 2, width, y + 1);
        ctx.stroke();
      }

      for (let line = 0; line < 150; line += 1) {
        const y = Math.random() * height;
        const length = 160 + Math.random() * 900;
        const start = Math.random() * width;
        ctx.strokeStyle =
          Math.random() > 0.5
            ? "rgba(95, 62, 32, 0.08)"
            : "rgba(255, 242, 214, 0.08)";
        ctx.lineWidth = 0.6 + Math.random() * 1.6;
        ctx.beginPath();
        ctx.moveTo(start, y);
        ctx.bezierCurveTo(
          start + length * 0.3,
          y - 7,
          start + length * 0.7,
          y + 8,
          start + length,
          y + Math.random() * 5
        );
        ctx.stroke();
      }

      for (let knot = 0; knot < 8; knot += 1) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        ctx.strokeStyle = "rgba(83, 53, 25, 0.12)";
        for (let ring = 1; ring < 5; ring += 1) {
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(x, y, ring * 12, ring * 3.5, 0.2, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      noise(ctx, width, height, 2200, 0.03);
    },
    { repeat: [2, 2] }
  );

export const makeMatTexture = () =>
  makeCanvasTexture(
    512,
    512,
    (ctx, width, height) => {
      ctx.fillStyle = "#7d8877";
      ctx.fillRect(0, 0, width, height);
      const glow = ctx.createRadialGradient(
        width * 0.42,
        height * 0.36,
        10,
        width * 0.42,
        height * 0.36,
        width * 0.75
      );
      glow.addColorStop(0, "rgba(220, 228, 204, 0.13)");
      glow.addColorStop(1, "rgba(33, 55, 38, 0.12)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
      for (let y = 0; y < height; y += 4) {
        ctx.strokeStyle = "rgba(238, 233, 213, 0.018)";
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y + 1);
        ctx.stroke();
      }
      for (let x = 0; x < width; x += 5) {
        ctx.strokeStyle = "rgba(32, 51, 35, 0.012)";
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 1, height);
        ctx.stroke();
      }
      noise(ctx, width, height, 1800, 0.025);
    },
    { repeat: [2, 2] }
  );

export const makeBookClothTexture = () =>
  makeCanvasTexture(512, 512, (ctx, width, height) => {
    ctx.fillStyle = "#d8ad3f";
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y += 3) {
      ctx.strokeStyle = "rgba(82, 61, 18, 0.07)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    for (let x = 0; x < width; x += 3) {
      ctx.strokeStyle = "rgba(255, 242, 178, 0.055)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    noise(ctx, width, height, 1000, 0.04);
  });

export const makeEdgeTexture = () =>
  makeCanvasTexture(
    512,
    64,
    (ctx, width, height) => {
      ctx.fillStyle = "#e7dcc7";
      ctx.fillRect(0, 0, width, height);
      for (let x = 0; x < width; x += 2 + Math.random() * 3) {
        ctx.strokeStyle = `rgba(117, 93, 58, ${0.05 + Math.random() * 0.12})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + Math.random() * 2, height);
        ctx.stroke();
      }
    },
    { repeat: [3, 1] }
  );

export const makeClothTexture = (hex = "#708070") =>
  makeCanvasTexture(256, 256, (ctx, width, height) => {
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, width, height);
    for (let x = 0; x < width; x += 3) {
      ctx.strokeStyle = "rgba(255,255,255,0.045)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 4) {
      ctx.strokeStyle = "rgba(26,34,28,0.04)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }, { repeat: [2, 2] });

export const matte = (color, options = {}) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.82,
    metalness: options.metalness ?? 0,
    map: options.map ?? null,
    bumpMap: options.bumpMap ?? null,
    bumpScale: options.bumpScale ?? 0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    side: options.side ?? THREE.FrontSide,
    depthWrite: options.depthWrite ?? true,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
    alphaTest: options.alphaTest ?? 0,
    envMapIntensity: options.envMapIntensity ?? 1
  });

export const physical = (color, options = {}) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness: options.roughness ?? 0.65,
    metalness: options.metalness ?? 0,
    clearcoat: options.clearcoat ?? 0,
    clearcoatRoughness: options.clearcoatRoughness ?? 0.8,
    sheen: options.sheen ?? 0,
    sheenColor: options.sheenColor ?? 0xffffff,
    map: options.map ?? null,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    side: options.side ?? THREE.FrontSide
  });

export const roundedBox = (width, height, depth, radius = 0.08, segments = 3) =>
  new RoundedBoxGeometry(width, height, depth, segments, radius);

export const addRoundedBox = (
  parent,
  size,
  material,
  position = [0, 0, 0],
  radius = 0.06
) => {
  const mesh = new THREE.Mesh(
    roundedBox(size[0], size[1], size[2], radius),
    material
  );
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

export const addCylinder = (
  parent,
  radiusTop,
  radiusBottom,
  height,
  material,
  position = [0, 0, 0],
  segments = 24
) => {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
    material
  );
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

export const addSphere = (
  parent,
  radius,
  material,
  position = [0, 0, 0],
  widthSegments = 24,
  heightSegments = 16
) => {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, widthSegments, heightSegments),
    material
  );
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

export const wrapText = (ctx, text, x, y, maxWidth, lineHeight, maxLines = 8) => {
  const words = text.split(" ");
  let line = "";
  let lineCount = 0;
  for (let index = 0; index < words.length; index += 1) {
    const testLine = `${line}${words[index]} `;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line.trim(), x, y + lineCount * lineHeight);
      line = `${words[index]} `;
      lineCount += 1;
      if (lineCount >= maxLines) break;
    } else {
      line = testLine;
    }
  }
  if (lineCount < maxLines) {
    ctx.fillText(line.trim(), x, y + lineCount * lineHeight);
  }
};

export const roundRect = (ctx, x, y, width, height, radius) => {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
};

export const makeTextTexture = (options) => {
  const {
    width = 1024,
    height = 512,
    background = "transparent",
    eyebrow = "",
    title = "",
    subtitle = "",
    lines = [],
    footer = "",
    color = "#27312c",
    accent = "#b86e3f",
    border = false,
    align = "left",
    titleSize = 82,
    font = "Georgia, 'Times New Roman', serif",
    lineSize = 30,
    padding = 72,
    paperLines = false
  } = options;

  return makeCanvasTexture(width, height, (ctx) => {
    if (background !== "transparent") {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);
    }
    if (paperLines) {
      for (let y = 0; y < height; y += 34) {
        ctx.strokeStyle = "rgba(92, 69, 38, 0.045)";
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    }
    if (border) {
      ctx.strokeStyle = "rgba(55, 73, 57, 0.22)";
      ctx.lineWidth = 3;
      roundRect(ctx, 28, 28, width - 56, height - 56, 20);
      ctx.stroke();
    }

    const x = align === "center" ? width / 2 : padding;
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    let cursorY = padding;

    if (eyebrow) {
      ctx.fillStyle = accent;
      ctx.font = `600 25px ${font}`;
      ctx.letterSpacing = "4px";
      ctx.fillText(eyebrow.toUpperCase(), x, cursorY);
      cursorY += 54;
    }
    if (title) {
      ctx.fillStyle = color;
      ctx.font = `500 ${titleSize}px ${font}`;
      wrapText(ctx, title, x, cursorY, width - padding * 2, titleSize * 1.03, 3);
      cursorY += titleSize * (title.split(" ").length > 5 ? 2.1 : 1.1) + 24;
    }
    if (subtitle) {
      ctx.fillStyle = "rgba(39, 49, 44, 0.7)";
      ctx.font = `italic 30px ${font}`;
      ctx.fillText(subtitle, x, cursorY);
      cursorY += 64;
    }
    for (const line of lines) {
      ctx.fillStyle = "rgba(39, 49, 44, 0.8)";
      ctx.font = `400 ${lineSize}px ${font}`;
      wrapText(ctx, line, x, cursorY, width - padding * 2, lineSize * 1.45, 2);
      cursorY += lineSize * (line.length > 70 ? 2.9 : 1.55);
    }
    if (footer) {
      ctx.fillStyle = accent;
      ctx.font = `600 22px ${font}`;
      ctx.fillText(footer, x, height - padding - 26);
    }
  });
};

export const makeLabelMesh = (width, height, texture, materialOptions = {}) => {
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    roughness: 0.84,
    metalness: 0,
    ...materialOptions
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
};

export const createContactShadow = (width, depth, opacity = 0.2) => {
  const texture = makeCanvasTexture(256, 256, (ctx, size) => {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.05,
      size / 2,
      size / 2,
      size * 0.5
    );
    gradient.addColorStop(0, "rgba(14, 18, 12, 0.68)");
    gradient.addColorStop(0.45, "rgba(14, 18, 12, 0.25)");
    gradient.addColorStop(1, "rgba(14, 18, 12, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  });
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
};

export const applyShadow = (object, cast = true, receive = true) => {
  object.traverse((child) => {
    if (child.isMesh && !child.userData.noShadow) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return object;
};
