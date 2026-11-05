import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  addCylinder,
  addRoundedBox,
  createContactShadow,
  makeBookClothTexture,
  makeCanvasTexture,
  makeClothTexture,
  makeEdgeTexture,
  makeLabelMesh,
  makeMatTexture,
  makePaperTexture,
  makeTextTexture,
  makeWoodTexture,
  physical,
  roundedBox
} from "./materials.js";
import { createCoffeeCup } from "./sceneKit.js";
import { createDiorama } from "./dioramas.js";
import {
  createBookplateTexture,
  createCoverTexture,
  createPageTexture,
  createTurnTexture
} from "./bookTextures.js";

const BOOK_W = 7.1;
const BOOK_D = 9.2;
const PAGE_Y = 0.47;
const COVER_HINGE_Y = 0.56;
const OPEN_SHIFT = BOOK_W / 2;
const SIDE_PAGE_Y = PAGE_Y + 0.012;

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const createRoundedMatGeometry = (width, depth, radius) => {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -depth / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + depth - radius);
  shape.quadraticCurveTo(x + width, y + depth, x + width - radius, y + depth);
  shape.lineTo(x + radius, y + depth);
  shape.quadraticCurveTo(x, y + depth, x, y + depth - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  const geometry = new THREE.ShapeGeometry(shape, 20);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
};

export class EverydayBook {
  constructor(container) {
    this.container = container;
    this.callbacks = {};
    this.state = "closed";
    this.currentIndex = 0;
    this.stages = new Map();
    this.tweens = [];
    this.pointer = new THREE.Vector2();
    this.pointerDown = null;
    this.lastPointer = new THREE.Vector2();
    this.isDragging = false;
    this.manualYaw = 0;
    this.manualPitch = 0;
    this.targetManualYaw = 0;
    this.targetManualPitch = 0;
    this.clock = new THREE.Clock();
    this.transitionRun = 0;
    this.lastHoverCheck = 0;
    this.isReady = false;
    this.baseCamera = new THREE.Vector3();
    this.speakingCharacter = null;

    this.initRenderer();
    this.initScene();
    this.buildDesk();
    this.buildBook();
    this.bindEvents();
    this.resize();
    this.isReady = true;
    this.animate();
  }

  setCallbacks(callbacks) {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.83;
    this.renderer.domElement.className = "book-canvas";
    this.renderer.domElement.setAttribute("aria-label", "Interactive 3D pop-up book");
    this.container.appendChild(this.renderer.domElement);
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#b99f7d");
    this.camera = new THREE.PerspectiveCamera(33, 1, 0.1, 180);
    this.camera.position.set(6.8, 12.7, 15.7);
    this.camera.lookAt(0, 0.8, 0);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnvironment = new RoomEnvironment();
    this.scene.environment = pmremGenerator.fromScene(roomEnvironment, 0.04).texture;
    this.scene.environmentIntensity = 0.42;
    roomEnvironment.dispose?.();
    pmremGenerator.dispose();

    const hemisphere = new THREE.HemisphereLight("#fff8e8", "#574c39", 1.15);
    this.scene.add(hemisphere);

    const key = new THREE.DirectionalLight("#fff4db", 2.5);
    key.position.set(-11, 18, 12);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -19;
    key.shadow.camera.right = 19;
    key.shadow.camera.top = 18;
    key.shadow.camera.bottom = -14;
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 48;
    key.shadow.bias = -0.00035;
    key.shadow.normalBias = 0.025;
    key.shadow.radius = 5;
    this.keyLight = key;
    this.scene.add(key);

    const fill = new THREE.DirectionalLight("#cfd9df", 0.52);
    fill.position.set(12, 9, -8);
    this.scene.add(fill);

    const warm = new THREE.PointLight("#ffd7a2", 7, 30, 2);
    warm.position.set(10, 8, 9);
    this.scene.add(warm);

    this.scene.add(new THREE.AmbientLight("#f7eedc", 0.16));
  }

  buildDesk() {
    const deskTexture = makeWoodTexture();
    deskTexture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const deskMaterial = physical("#c2a17a", {
      roughness: 0.76,
      map: deskTexture
    });
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(70, 56), deskMaterial);
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = 0;
    desk.receiveShadow = true;
    this.scene.add(desk);

    const matMaterial = physical("#b5beae", {
      roughness: 0.98,
      map: makeMatTexture()
    });
    const mat = new THREE.Mesh(createRoundedMatGeometry(27, 20, 1.0), matMaterial);
    mat.position.y = 0.028;
    mat.receiveShadow = true;
    this.scene.add(mat);

    const studioShadow = createContactShadow(28, 22, 0.18);
    studioShadow.position.y = 0.01;
    this.scene.add(studioShadow);

    const prop = new THREE.Group();
    prop.position.set(11.7, 0.05, 5.2);
    prop.rotation.y = -0.4;
    this.scene.add(prop);
    createCoffeeCup(prop, [0, 0, 0], 4.2, "#e9dfcd");
    const saucerShadow = createContactShadow(2.2, 2.0, 0.3);
    saucerShadow.position.y = 0.004;
    prop.add(saucerShadow);

    const pencil = new THREE.Group();
    pencil.position.set(-12.4, 0.07, 4.6);
    pencil.rotation.y = 0.55;
    this.scene.add(pencil);
    const graphite = physical("#5a544a", { roughness: 0.5 });
    addCylinder(pencil, 0.055, 0.11, 5.2, graphite, [0, 0, 0], 6).rotation.z = Math.PI / 2;
    const tip = addCylinder(
      pencil,
      0.001,
      0.055,
      0.4,
      physical("#c9b08f", { roughness: 0.75 }),
      [2.72, 0, 0],
      6
    );
    tip.rotation.z = Math.PI / 2;
    const eraser = addCylinder(
      pencil,
      0.11,
      0.11,
      0.22,
      physical("#c57868", { roughness: 0.8 }),
      [-2.66, 0, 0],
      10
    );
    eraser.rotation.z = Math.PI / 2;
  }

  buildBook() {
    this.bookRoot = new THREE.Group();
    this.bookRoot.position.set(0, 0.105, 0);
    this.scene.add(this.bookRoot);

    const clothTexture = makeBookClothTexture();
    this.coverCloth = physical("#d6ad3e", {
      roughness: 0.77,
      map: clothTexture,
      bumpMap: clothTexture,
      bumpScale: 0.008
    });
    const pagePaper = physical("#f7eedf", {
      roughness: 0.94,
      map: makePaperTexture()
    });
    const edgeTexture = makeEdgeTexture();
    const pageEdge = physical("#e7dcc8", {
      roughness: 0.96,
      map: edgeTexture
    });

    const backCover = addRoundedBox(
      this.bookRoot,
      [BOOK_W + 0.12, 0.12, BOOK_D + 0.1],
      this.coverCloth,
      [0, 0.06, 0],
      0.075
    );
    backCover.castShadow = true;

    const pageMaterials = [
      pageEdge,
      pageEdge,
      pagePaper,
      pagePaper,
      pageEdge,
      pageEdge
    ];
    const pages = new THREE.Mesh(
      roundedBox(BOOK_W - 0.11, 0.36, BOOK_D - 0.12, 0.035, 2),
      pageMaterials
    );
    pages.position.set(0.01, 0.3, 0);
    pages.castShadow = true;
    pages.receiveShadow = true;
    this.bookRoot.add(pages);

    const bookShadow = createContactShadow(16.4, 13.1, 0.42);
    bookShadow.position.set(0, -0.075, 0.28);
    bookShadow.rotation.z = -0.01;
    this.bookRoot.add(bookShadow);

    const spine = addRoundedBox(
      this.bookRoot,
      [0.18, 0.56, BOOK_D + 0.1],
      this.coverCloth,
      [-BOOK_W / 2 - 0.025, 0.31, 0],
      0.08
    );
    spine.castShadow = true;
    for (const z of [-3.6, -1.25, 1.25, 3.6]) {
      const band = addRoundedBox(
        this.bookRoot,
        [0.215, 0.08, 0.18],
        physical("#b68b2d", { roughness: 0.44, metalness: 0.24 }),
        [-BOOK_W / 2 - 0.035, 0.39, z],
        0.02
      );
      band.castShadow = true;
    }

    const spineLabelTexture = makeTextTexture({
      width: 240,
      height: 1100,
      background: "#f0e2bf",
      title: "EVERYDAY\nENGLISH",
      subtitle: "VOL. I",
      color: "#415647",
      accent: "#9a6f2b",
      border: true,
      align: "center",
      titleSize: 52,
      padding: 26
    });
    const spineLabel = makeLabelMesh(0.48, 2.25, spineLabelTexture);
    spineLabel.position.set(-BOOK_W / 2 - 0.12, 0.42, 0);
    spineLabel.rotation.set(0, -Math.PI / 2, 0);
    this.bookRoot.add(spineLabel);

    this.frontCover = new THREE.Group();
    this.frontCover.position.set(-BOOK_W / 2, COVER_HINGE_Y, 0);
    this.bookRoot.add(this.frontCover);

    const cover = addRoundedBox(
      this.frontCover,
      [BOOK_W + 0.1, 0.16, BOOK_D + 0.1],
      this.coverCloth,
      [BOOK_W / 2, 0, 0],
      0.08
    );
    cover.castShadow = true;
    cover.receiveShadow = true;
    cover.userData.isBookCover = true;

    const titleTexture = createCoverTexture();
    const frontCoverTitle = makeLabelMesh(BOOK_W - 0.18, BOOK_D - 0.18, titleTexture, {
      roughness: 0.58
    });
    frontCoverTitle.rotation.x = -Math.PI / 2;
    frontCoverTitle.position.set(BOOK_W / 2, 0.081, 0);
    frontCoverTitle.userData.isBookCover = true;
    this.frontCover.add(frontCoverTitle);
    this.frontCoverTitle = frontCoverTitle;

    const innerTexture = createBookplateTexture();
    const innerCover = makeLabelMesh(BOOK_W - 0.25, BOOK_D - 0.25, innerTexture);
    innerCover.rotation.x = Math.PI / 2;
    innerCover.position.set(BOOK_W / 2, -0.081, 0);
    this.frontCover.add(innerCover);

    const goldCornerMaterial = physical("#b69650", {
      roughness: 0.38,
      metalness: 0.58
    });
    for (const x of [0.08, BOOK_W - 0.08]) {
      for (const z of [-BOOK_D / 2 + 0.08, BOOK_D / 2 - 0.08]) {
        const corner = addCylinder(
          this.frontCover,
          0.095,
          0.095,
          0.012,
          goldCornerMaterial,
          [x, 0.085, z],
          16
        );
        corner.castShadow = false;
      }
    }

    const pageTop = new THREE.Mesh(
      new THREE.PlaneGeometry(BOOK_W - 0.24, BOOK_D - 0.24),
      new THREE.MeshStandardMaterial({
        map: createPageTexture({
          number: "01",
          chapter: "The Corner Café",
          subtitle: "At the Counter"
        }),
        roughness: 0.93
      })
    );
    pageTop.rotation.x = -Math.PI / 2;
    pageTop.position.set(0.01, PAGE_Y + 0.009, 0);
    pageTop.receiveShadow = true;
    this.bookRoot.add(pageTop);
    this.currentPageTop = pageTop;

    const ribbonMaterial = physical("#7d3842", {
      roughness: 0.84,
      map: makeClothTexture("#7d3842"),
      side: THREE.DoubleSide
    });
    const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 2.7), ribbonMaterial);
    ribbon.rotation.x = -Math.PI / 2;
    ribbon.position.set(1.15, PAGE_Y + 0.018, 3.15);
    ribbon.castShadow = true;
    this.bookRoot.add(ribbon);
    const ribbonTailTexture = makeCanvasTexture(120, 700, (ctx, width, height) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "#7d3842");
      gradient.addColorStop(1, "#5a2831");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "rgba(244, 226, 181, 0.5)";
      ctx.fillRect(22, height - 38, width - 44, 2);
    });
    const tail = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 1.1),
      new THREE.MeshStandardMaterial({
        map: ribbonTailTexture,
        roughness: 0.88,
        side: THREE.DoubleSide
      })
    );
    tail.position.set(1.15, PAGE_Y + 0.01, 4.93);
    tail.rotation.x = -Math.PI / 2 - 0.12;
    tail.castShadow = true;
    this.bookRoot.add(tail);
    this.ribbon = ribbon;
    this.ribbonTail = tail;

    this.bookRoot.traverse((child) => {
      if (child.isMesh) {
        child.userData.isBook = true;
        if (child !== frontCoverTitle && child !== innerCover) child.receiveShadow = true;
      }
    });
    frontCoverTitle.userData.isBookCover = true;
    cover.userData.isBookCover = true;

    this.pageLeafs = [];
    for (let index = 0; index < 2; index += 1) {
      const leafPivot = new THREE.Group();
      leafPivot.position.set(-BOOK_W / 2, COVER_HINGE_Y - 0.085 - index * 0.025, 0);
      const leaf = new THREE.Mesh(
        roundedBox(BOOK_W - 0.15, 0.012, BOOK_D - 0.2, 0.006, 1),
        pagePaper
      );
      leaf.position.x = BOOK_W / 2;
      leaf.castShadow = true;
      leafPivot.add(leaf);
      leafPivot.rotation.z = 0;
      this.bookRoot.add(leafPivot);
      this.pageLeafs.push(leafPivot);
    }
  }

  ensureStage(index) {
    if (this.stages.has(index)) return this.stages.get(index);
    const sceneData = this.callbacks.getScene?.(index);
    if (!sceneData) return null;
    const diorama = createDiorama(sceneData.id);
    diorama.root.position.set(-BOOK_W / 2, SIDE_PAGE_Y + 0.02, 0.1);
    diorama.root.visible = false;
    diorama.root.scale.set(1, 0.02, 1);
    diorama.root.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    this.bookRoot.add(diorama.root);
    this.stages.set(index, { ...diorama, readyAt: performance.now() });
    return this.stages.get(index);
  }

  buildAllStages() {
    const count = this.callbacks.getSceneCount?.() ?? 3;
    for (let index = 0; index < count; index += 1) this.ensureStage(index);
  }

  async openBook() {
    if (this.state !== "closed") return;
    this.state = "opening";
    this.callbacks.onOpeningStart?.();
    const stage = this.ensureStage(this.currentIndex);
    const token = ++this.transitionRun;
    const start = performance.now();
    const duration = 3200;
    const closedPosition = this.getClosedCamera();
    const openPosition = this.getOpenCamera();

    await new Promise((resolve) => {
      const run = () => {
        if (token !== this.transitionRun) {
          resolve();
          return;
        }
        const progress = clamp01((performance.now() - start) / duration);
        const ease = easeInOutCubic(progress);
        this.frontCover.rotation.z = ease * Math.PI * 0.986;
        this.bookRoot.position.x = ease * OPEN_SHIFT;
        this.bookRoot.position.y = 0.105 + Math.sin(progress * Math.PI) * 0.045;
        this.bookRoot.rotation.z = Math.sin(progress * Math.PI) * -0.008;
        this.ribbon.rotation.z = Math.sin(progress * Math.PI) * 0.07;
        this.ribbonTail.rotation.z = Math.sin(progress * Math.PI) * -0.14;

        this.pageLeafs.forEach((leaf, index) => {
          const local = clamp01((progress - 0.34 - index * 0.07) / 0.4);
          leaf.rotation.z = Math.sin(local * Math.PI) * (0.28 + index * 0.09);
        });

        const camProgress = easeOutCubic(clamp01((progress - 0.02) / 0.82));
        this.camera.position.lerpVectors(
          closedPosition.position,
          openPosition.position,
          camProgress
        );
        this.camera.lookAt(
          new THREE.Vector3().lerpVectors(closedPosition.target, openPosition.target, camProgress)
        );

        if (stage) {
          const rise = easeOutBack(clamp01((progress - 0.48) / 0.48));
          stage.root.visible = progress > 0.47;
          stage.root.scale.y = Math.max(0.015, rise);
        }

        if (progress < 1) {
          requestAnimationFrame(run);
        } else {
          this.frontCover.rotation.z = Math.PI * 0.986;
          this.bookRoot.position.x = OPEN_SHIFT;
          this.bookRoot.position.y = 0.105;
          this.bookRoot.rotation.z = 0;
          this.pageLeafs.forEach((leaf) => {
            leaf.rotation.z = 0;
          });
          resolve();
        }
      };
      requestAnimationFrame(run);
    });

    if (stage) {
      stage.root.visible = true;
      stage.root.scale.y = 1;
    }
    this.state = "reading";
    this.baseCamera.copy(openPosition.position);
    this.callbacks.onOpened?.();
    window.setTimeout(() => this.buildAllStages(), 700);
  }

  getClosedCamera() {
    const aspect = this.camera.aspect;
    const compact = aspect < 1.15;
    return {
      position: new THREE.Vector3(
        compact ? 5.4 : 7.2,
        compact ? 15.4 : 13.3,
        compact ? 20.2 : 16.4
      ),
      target: new THREE.Vector3(0, 0.8, 0)
    };
  }

  getOpenCamera() {
    const aspect = this.camera.aspect;
    let distanceScale = 1;
    if (aspect < 1.2) distanceScale = 1.34;
    else if (aspect < 1.5) distanceScale = 1.14;
    else if (aspect > 2.05) distanceScale = 0.92;
    return {
      position: new THREE.Vector3(0, 14.2 * distanceScale, 13.0 * distanceScale),
      target: new THREE.Vector3(0, 1.55, -0.28)
    };
  }

  async turnTo(index, direction = "next") {
    if (this.state !== "reading" || index === this.currentIndex) return false;
    this.state = "turning";
    const token = ++this.transitionRun;
    this.callbacks.onTurnStart?.(this.currentIndex, index, direction);
    const oldStage = this.ensureStage(this.currentIndex);
    const newStage = this.ensureStage(index);
    if (!newStage) {
      this.state = "reading";
      return false;
    }

    if (oldStage?.characters) {
      Object.values(oldStage.characters).forEach((person) => {
        person.setTalking(false);
        person.setActive(false);
      });
    }
    newStage.root.visible = false;
    newStage.root.scale.set(1, 0.02, 1);
    newStage.root.position.y = SIDE_PAGE_Y + 0.02;
    const pageSheet = this.createTurnSheet(index, this.callbacks.getScene?.(index));
    this.bookRoot.add(pageSheet.group);
    pageSheet.group.visible = false;

    let swapped = false;
    let uiSwapped = false;
    await new Promise((resolve) => {
      const start = performance.now();
      const duration = 2550;
      const run = () => {
        if (token !== this.transitionRun) {
          pageSheet.group.visible = false;
          resolve();
          return;
        }
        const raw = clamp01((performance.now() - start) / duration);

        const oldProgress = easeOutCubic(clamp01(raw / 0.25));
        if (oldStage) {
          oldStage.root.scale.y = Math.max(0.025, 1 - oldProgress * 0.975);
          oldStage.root.position.y = SIDE_PAGE_Y + 0.02 - oldProgress * 0.16;
        }

        if (raw > 0.18) pageSheet.group.visible = true;
        const pageLocal = clamp01((raw - 0.18) / 0.5);
        const pageProgress =
          direction === "next"
            ? easeInOutCubic(pageLocal)
            : 1 - easeInOutCubic(pageLocal);
        pageSheet.update(pageProgress, raw);

        if (raw > 0.47 && !swapped) {
          swapped = true;
          if (oldStage) oldStage.root.visible = false;
          newStage.root.visible = true;
          this.currentIndex = index;
          this.swapPageTexture(this.callbacks.getScene?.(index));
        }
        if (raw > 0.42) {
          const newProgress = easeOutBack(clamp01((raw - 0.42) / 0.43));
          newStage.root.scale.y = Math.max(0.02, newProgress);
          newStage.root.position.y = SIDE_PAGE_Y + 0.02;
        }
        if (raw > 0.58 && !uiSwapped) {
          uiSwapped = true;
          this.callbacks.onSceneSwap?.(index);
        }

        if (raw < 1) {
          requestAnimationFrame(run);
        } else {
          pageSheet.group.visible = false;
          this.bookRoot.remove(pageSheet.group);
          pageSheet.mesh.geometry.dispose();
          pageSheet.mesh.material.map?.dispose();
          pageSheet.mesh.material.dispose();
          if (oldStage) {
            oldStage.root.visible = false;
            oldStage.root.scale.set(1, 1, 1);
            oldStage.root.position.y = SIDE_PAGE_Y + 0.02;
          }
          newStage.root.visible = true;
          newStage.root.scale.set(1, 1, 1);
          newStage.root.position.y = SIDE_PAGE_Y + 0.02;
          if (!uiSwapped) this.callbacks.onSceneSwap?.(index);
          resolve();
        }
      };
      requestAnimationFrame(run);
    });

    this.state = "reading";
    this.callbacks.onTurnEnd?.(index);
    return true;
  }

  createTurnSheet(index, sceneData) {
    const geometry = new THREE.PlaneGeometry(BOOK_W, BOOK_D, 32, 28);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(BOOK_W / 2, 0, 0);
    const position = geometry.attributes.position;
    const original = new Float32Array(position.array);
    const baseY = new Float32Array(position.count);
    for (let vertex = 0; vertex < position.count; vertex += 1) {
      baseY[vertex] = original[vertex * 3 + 1];
    }

    const material = new THREE.MeshStandardMaterial({
      map: createTurnTexture(sceneData),
      roughness: 0.9,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const group = new THREE.Group();
    group.position.set(-BOOK_W / 2, COVER_HINGE_Y - 0.03, 0);
    group.add(mesh);
    return {
      group,
      mesh,
      update(progress, raw) {
        group.rotation.z = Math.PI * progress;
        const bow = Math.sin(Math.PI * progress) * (0.42 + Math.sin(raw * Math.PI * 3) * 0.035);
        const array = position.array;
        const phase = raw * Math.PI * 2.3;
        for (let vertex = 0; vertex < position.count; vertex += 1) {
          const baseX = original[vertex * 3];
          const ux = clamp01(baseX / BOOK_W);
          array[vertex * 3 + 1] =
            baseY[vertex] +
            bow * Math.sin(Math.PI * ux) * (0.8 + 0.2 * Math.sin(ux * Math.PI * 3 + phase));
        }
        position.needsUpdate = true;
        geometry.computeVertexNormals();
        material.opacity = raw > 0.1 ? 1 : raw / 0.1;
      }
    };
  }

  swapPageTexture(scene) {
    if (!scene || !this.currentPageTop) return;
    this.currentPageTop.material.map?.dispose?.();
    this.currentPageTop.material.map = createPageTexture(scene);
    this.currentPageTop.material.needsUpdate = true;
  }

  setCharacterFocus(characterId) {
    this.speakingCharacter = characterId;
    const stage = this.stages.get(this.currentIndex);
    if (!stage?.characters) return;
    Object.entries(stage.characters).forEach(([id, person]) => {
      person.setTalking(id === characterId);
      person.setActive(id === characterId);
    });
  }

  stopTalking() {
    const stage = this.stages.get(this.currentIndex);
    if (!stage?.characters) return;
    Object.values(stage.characters).forEach((person) => person.setTalking(false));
  }

  clearCharacterFocus() {
    this.speakingCharacter = null;
    const stage = this.stages.get(this.currentIndex);
    if (!stage?.characters) return;
    Object.values(stage.characters).forEach((person) => {
      person.setTalking(false);
      person.setActive(false);
    });
  }

  resetView() {
    this.targetManualYaw = 0;
    this.targetManualPitch = 0;
  }

  get characterRoots() {
    const stage = this.stages.get(this.currentIndex);
    if (!stage?.characters) return [];
    return Object.values(stage.characters).map((person) => person.root);
  }

  pick(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster = this.raycaster ?? new THREE.Raycaster();
    this.raycaster.setFromCamera(this.pointer, this.camera);
    if (this.state === "closed" || this.state === "opening") {
      const hits = this.raycaster.intersectObject(this.bookRoot, true);
      const bookHit = hits.find(
        (hit) => hit.object.userData.isBook || hit.object.userData.isBookCover
      );
      return bookHit ? { type: "book" } : null;
    }
    if (this.state !== "reading") return null;
    const hits = this.raycaster.intersectObjects(this.characterRoots, true);
    if (!hits.length) return null;
    let object = hits[0].object;
    while (object && !object.userData.characterId) object = object.parent;
    return object?.userData.characterId
      ? { type: "character", characterId: object.userData.characterId }
      : null;
  }

  bindEvents() {
    const canvas = this.renderer.domElement;
    canvas.addEventListener("pointerdown", (event) => {
      this.pointerDown = { x: event.clientX, y: event.clientY };
      this.lastPointer.set(event.clientX, event.clientY);
      this.isDragging = false;
      canvas.setPointerCapture?.(event.pointerId);
    });

    canvas.addEventListener("pointermove", (event) => {
      if (this.pointerDown && this.state === "reading") {
        const dx = event.clientX - this.lastPointer.x;
        const dy = event.clientY - this.lastPointer.y;
        const total = Math.hypot(
          event.clientX - this.pointerDown.x,
          event.clientY - this.pointerDown.y
        );
        if (total > 5) this.isDragging = true;
        if (this.isDragging) {
          this.targetManualYaw = THREE.MathUtils.clamp(
            this.targetManualYaw + dx * 0.0022,
            -0.24,
            0.24
          );
          this.targetManualPitch = THREE.MathUtils.clamp(
            this.targetManualPitch - dy * 0.0014,
            -0.1,
            0.12
          );
          canvas.style.cursor = "grabbing";
          this.lastPointer.set(event.clientX, event.clientY);
        }
      } else {
        const now = performance.now();
        if (now - this.lastHoverCheck > 70) {
          this.lastHoverCheck = now;
          const hit = this.pick(event);
          canvas.style.cursor =
            this.state === "closed" && hit?.type === "book"
              ? "pointer"
              : hit?.type === "character"
                ? "pointer"
                : this.state === "reading"
                  ? "grab"
                  : "default";
        }
      }
    });

    const finishPointer = (event) => {
      const wasDragging = this.isDragging;
      this.pointerDown = null;
      this.isDragging = false;
      if (!wasDragging) {
        const hit = this.pick(event);
        if (hit?.type === "book" && this.state === "closed") {
          this.openBook();
        } else if (hit?.type === "character") {
          this.callbacks.onCharacterClick?.(hit.characterId);
        }
      }
      canvas.style.cursor = this.state === "closed" ? "pointer" : "grab";
    };
    canvas.addEventListener("pointerup", finishPointer);
    canvas.addEventListener("pointercancel", finishPointer);
    canvas.addEventListener("pointerleave", () => {
      if (!this.isDragging) {
        canvas.style.cursor = this.state === "closed" ? "pointer" : "grab";
      }
    });
    canvas.addEventListener("dblclick", () => {
      if (this.state === "reading") this.resetView();
    });
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    if (this.state === "reading" || this.state === "opening") {
      const open = this.getOpenCamera();
      this.baseCamera.copy(open.position);
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const time = this.clock.elapsedTime;

    for (let index = this.tweens.length - 1; index >= 0; index -= 1) {
      if (!this.tweens[index].update(delta)) this.tweens.splice(index, 1);
    }

    this.manualYaw += (this.targetManualYaw - this.manualYaw) * Math.min(1, delta * 7);
    this.manualPitch += (this.targetManualPitch - this.manualPitch) * Math.min(1, delta * 7);
    if (this.state === "reading") {
      const open = this.getOpenCamera();
      const yaw = this.manualYaw;
      const pitch = this.manualPitch;
      const distance = open.position.distanceTo(open.target);
      const baseAzimuth = Math.atan2(
        open.position.x - open.target.x,
        open.position.z - open.target.z
      );
      const elevation = Math.asin((open.position.y - open.target.y) / distance);
      const azimuth = baseAzimuth + yaw;
      const polar = THREE.MathUtils.clamp(elevation + pitch, 0.38, 1.08);
      const horizontal = Math.cos(polar) * distance;
      const targetPosition = new THREE.Vector3(
        open.target.x + Math.sin(azimuth) * horizontal,
        open.target.y + Math.sin(polar) * distance,
        open.target.z + Math.cos(azimuth) * horizontal
      );
      this.camera.position.lerp(targetPosition, Math.min(1, delta * 8));
      this.camera.lookAt(open.target);
      this.baseCamera.copy(targetPosition);
    }

    const stage = this.stages.get(this.currentIndex);
    if (stage?.characters) {
      Object.values(stage.characters).forEach((person) => person.update(time, delta));
    }
    if (this.pageLeafs && this.state !== "opening") {
      const flutter = Math.sin(time * 1.1) * 0.0015;
      this.pageLeafs.forEach((leaf) => {
        leaf.rotation.z = flutter;
      });
    }
    this.renderer.render(this.scene, this.camera);
  }
}
