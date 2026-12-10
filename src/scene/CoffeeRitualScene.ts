import * as THREE from 'three';

export interface RitualSceneCallbacks {
  onReady?: () => void;
  onFrame?: (progress: number, chapterIndex: number) => void;
  onWebGLError?: () => void;
}

export interface RitualSceneController {
  setTargetProgress: (progress: number) => void;
  resize: () => void;
  dispose: () => void;
}

const PI = Math.PI;
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smoothstep = (x: number) => x * x * (3 - 2 * x);
const smootherstep = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createCoffeeRitualScene(
  canvas: HTMLCanvasElement,
  reduceMotion: boolean,
  callbacks: RitualSceneCallbacks,
): RitualSceneController | null {
  const isSoftwareGl = detectSoftwareWebGL();

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    callbacks.onWebGLError?.();
    return null;
  }

  const dpr = isSoftwareGl
    ? 1
    : Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.85 : 2.15);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  /* ============ SCENE & CAMERA ============ */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111011);
  scene.fog = new THREE.FogExp2(0x111011, 0.044);

  const cam = new THREE.PerspectiveCamera(34, 1, 0.05, 80);

  /* ============ STUDIO REFLECTION ENVIRONMENT (PMREM) ============ */
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c0a09);
  const envGeos: THREE.BufferGeometry[] = [];
  const envMats: THREE.Material[] = [];

  const addEnvPanel = (
    colorHex: number,
    intensity: number,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    envGeos.push(geo);
    envMats.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  // Studio softbox reflections for realistic brushed steel & glass highlights
  addEnvPanel(0xffc88a, 9.5, 7, 5, 4.5, 5, 4.5);
  addEnvPanel(0xfff4e4, 6.8, 1.8, 7.5, -5.2, 2.4, 2.2);
  addEnvPanel(0xff9d4a, 3.6, 10, 2.4, 0, -0.5, -6);
  addEnvPanel(0xffffff, 5.0, 5.5, 1.8, 0, 6.2, -1.5);
  addEnvPanel(0xffbe7d, 4.5, 3.5, 3.5, -4, -1.5, 4);

  const envRT = pmrem.fromScene(envScene, 0.024);
  scene.environment = envRT.texture;
  pmrem.dispose();
  envGeos.forEach((g) => g.dispose());
  envMats.forEach((m) => m.dispose());

  /* ============ STUDIO LIGHTING RIG ============ */
  scene.add(new THREE.HemisphereLight(0xffe6ca, 0x161210, 0.62));

  const key = new THREE.DirectionalLight(0xffcb8c, 2.85);
  key.castShadow = !isSoftwareGl;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -2.4;
  key.shadow.camera.right = 2.4;
  key.shadow.camera.top = 2.4;
  key.shadow.camera.bottom = -2.4;
  key.shadow.camera.near = 0.1;
  key.shadow.camera.far = 16;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key, key.target);

  const rim = new THREE.PointLight(0xfff1de, 1.65, 9, 2);
  const fill = new THREE.PointLight(0xffa44d, 1.55, 7, 2);
  const accent = new THREE.PointLight(0xffb86c, 1.15, 5, 2);
  // Subtle overhead studio beauty light for the final top-down latte art reveal
  const overheadSpot = new THREE.PointLight(0xffe7c8, 0.0, 4.5, 2);
  scene.add(rim, fill, accent, overheadSpot);

  /* ============ MATERIALS & PROCEDURAL TEXTURES ============ */
  const matStandard = (
    color: number,
    roughness: number,
    metalness: number,
    extra?: THREE.MeshStandardMaterialParameters,
  ) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      ...extra,
    });

  const blackMat = matStandard(0x161517, 0.48, 0.24);
  const charcoalMat = matStandard(0x1f1d1e, 0.56, 0.18);
  const steelMat = matStandard(0xd2d6da, 0.18, 0.96);
  const brushMat = matStandard(0xaeb2b6, 0.34, 0.94);
  const darkMat = matStandard(0x181513, 0.62, 0.32);
  const walnutMat = matStandard(0x2e1c12, 0.65, 0.04);
  const amberEmit = () =>
    matStandard(0x281808, 0.36, 0, {
      emissive: 0xffa638,
      emissiveIntensity: 0,
    });

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const Box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const Cyl = (a: number, b: number, h: number, s = 32) =>
    new THREE.CylinderGeometry(a, b, h, s);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  const makeContactShadowTexture = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
      grad.addColorStop(0, 'rgba(0,0,0,0.78)');
      grad.addColorStop(0.5, 'rgba(0,0,0,0.34)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(c);
  };
  const contactTex = makeContactShadowTexture();

  const makeContactShadow = (sx: number, sz: number, x: number, z: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(sx, sz),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      }),
    );
    m.rotation.x = -PI / 2;
    m.position.set(x, 0.003, z);
    scene.add(m);
    return m;
  };

  const makeSlateRoughnessMap = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#747474';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2800; i++) {
        const v = 88 + Math.floor(Math.random() * 68);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 3, 2);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(18, 18);
    tex.anisotropy = maxAniso;
    return tex;
  };

  const makeStudioBackdropTexture = () => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#100f10';
      ctx.fillRect(0, 0, 1024, 512);

      // Subtle warm studio glow behind Grinder (left-center) and Espresso Machine (right-center)
      const g1 = ctx.createRadialGradient(260, 280, 20, 260, 280, 310);
      g1.addColorStop(0, 'rgba(66, 46, 32, 0.62)');
      g1.addColorStop(0.55, 'rgba(34, 26, 22, 0.32)');
      g1.addColorStop(1, 'rgba(16, 15, 16, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, 1024, 512);

      const g2 = ctx.createRadialGradient(730, 280, 20, 730, 280, 340);
      g2.addColorStop(0, 'rgba(72, 50, 34, 0.65)');
      g2.addColorStop(0.55, 'rgba(36, 27, 22, 0.32)');
      g2.addColorStop(1, 'rgba(16, 15, 16, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, 1024, 512);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  /* ============ STUDIO COUNTERTOP & CYCLORAMA BACKDROP ============ */
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    matStandard(0x161413, 0.48, 0.2, { roughnessMap: makeSlateRoughnessMap() }),
  );
  floor.rotation.x = -PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 8.5),
    new THREE.MeshBasicMaterial({
      map: makeStudioBackdropTexture(),
      depthWrite: false,
    }),
  );
  backdrop.position.set(2.5, 3.2, -3.4);
  scene.add(backdrop);

  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 48),
    new THREE.MeshBasicMaterial({
      color: 0x26160a,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  pool.rotation.x = -PI / 2;
  pool.position.y = 0.002;
  scene.add(pool);

  makeContactShadow(1.12, 1.15, 0, 0.08);
  makeContactShadow(2.15, 1.65, 5, 0.04);

  // Small sleek walnut & steel portafilter resting stand beside the grinder
  const stand = new THREE.Group();
  stand.position.set(0.66, 0, 0.22);
  stand.rotation.y = -0.35;
  scene.add(stand);
  addMesh(stand, Cyl(0.085, 0.095, 0.03, 28), charcoalMat, 0, 0.015, 0);
  addMesh(stand, Cyl(0.072, 0.072, 0.012, 28), steelMat, 0, 0.033, 0);
  makeContactShadow(0.32, 0.32, 0.66, 0.22);

  /* ============ COMMERCIAL GRINDER (G) ============ */
  const G = new THREE.Group();
  scene.add(G);

  // Main matte charcoal housing & chamfered base
  addMesh(G, Box(0.49, 0.88, 0.43), blackMat, 0, 0.46, -0.01);
  addMesh(G, Box(0.54, 0.045, 0.64), charcoalMat, 0, 0.0225, 0.11);
  // Rubber feet
  [
    [-0.22, -0.16],
    [0.22, -0.16],
    [-0.22, 0.38],
    [0.22, 0.38],
  ].forEach(([fx, fz]) => {
    addMesh(G, Cyl(0.022, 0.024, 0.016, 16), darkMat, fx, 0.008, fz);
  });

  // Recessed stainless drip catch plate in front base
  addMesh(G, Box(0.24, 0.014, 0.17), brushMat, 0, 0.046, 0.33);
  addMesh(G, Box(0.20, 0.006, 0.13), steelMat, 0, 0.052, 0.33);

  // Brushed stainless steel front vertical pilasters
  addMesh(G, Box(0.044, 0.72, 0.026), brushMat, -0.205, 0.45, 0.215);
  addMesh(G, Box(0.044, 0.72, 0.026), brushMat, 0.205, 0.45, 0.215);

  // Upper front control console (matching first reference image)
  addMesh(G, Box(0.35, 0.11, 0.055), charcoalMat, 0, 0.78, 0.225);
  addMesh(G, Box(0.28, 0.068, 0.016), darkMat, 0, 0.78, 0.25);
  // Left tactile button + Right rotary dial
  addMesh(G, Cyl(0.016, 0.016, 0.014, 18), darkMat, -0.105, 0.78, 0.258, PI / 2);
  addMesh(G, Cyl(0.021, 0.021, 0.018, 22), steelMat, 0.105, 0.78, 0.258, PI / 2);
  addMesh(G, Cyl(0.015, 0.015, 0.022, 20), blackMat, 0.105, 0.78, 0.262, PI / 2);

  // Three warm amber horizontal LED bar indicators
  const leds = [0, 1, 2].map((i) => {
    const m = amberEmit();
    addMesh(G, Box(0.036, 0.008, 0.008), m, -0.05 + i * 0.05, 0.78, 0.258);
    return m;
  });

  // Angled brushed stainless steel chute housing & nozzle
  addMesh(G, Box(0.14, 0.1, 0.13), charcoalMat, 0, 0.67, 0.26);
  addMesh(G, Cyl(0.034, 0.029, 0.14, 28), steelMat, 0, 0.615, 0.335, 0.42, 0, 0);

  // Portafilter fork cradle & activation button
  addMesh(G, Box(0.12, 0.16, 0.045), charcoalMat, 0, 0.46, 0.245);
  addMesh(G, Cyl(0.016, 0.016, 0.03, 18), steelMat, 0, 0.46, 0.28, PI / 2);
  addMesh(G, Box(0.16, 0.014, 0.13), steelMat, 0, 0.40, 0.33);
  addMesh(G, Box(0.024, 0.014, 0.11), steelMat, -0.078, 0.455, 0.34);
  addMesh(G, Box(0.024, 0.014, 0.11), steelMat, 0.078, 0.455, 0.34);

  // Machined stainless steel adjustment collar + knurled teeth + lever pin
  const rg = new THREE.Group();
  rg.position.y = 0.925;
  G.add(rg);
  addMesh(rg, Cyl(0.24, 0.255, 0.034, 56), steelMat, 0, -0.018, 0);
  addMesh(rg, new THREE.TorusGeometry(0.275, 0.024, 16, 56), brushMat, 0, 0.008, 0, PI / 2);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * PI * 2;
    addMesh(
      rg,
      Box(0.011, 0.024, 0.028),
      darkMat,
      Math.cos(a) * 0.292,
      0.008,
      Math.sin(a) * 0.292,
      0,
      -a + PI / 2,
      0,
    );
  }
  // Right-side adjustment lever pin & front index notch
  addMesh(rg, Cyl(0.01, 0.01, 0.095, 16), steelMat, 0.32, 0.01, 0, 0, 0, PI / 2);
  addMesh(rg, Cyl(0.016, 0.016, 0.018, 16), steelMat, 0.365, 0.01, 0, 0, 0, PI / 2);
  addMesh(rg, Box(0.018, 0.032, 0.024), steelMat, 0, 0.012, 0.295);

  // Internal conical steel burr & anti-popcorn diverter visible inside hopper throat
  const burrRotor = new THREE.Group();
  burrRotor.position.y = 0.96;
  G.add(burrRotor);
  addMesh(burrRotor, Cyl(0.045, 0.11, 0.12, 24), steelMat, 0, 0, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2;
    addMesh(
      burrRotor,
      Box(0.012, 0.08, 0.04),
      brushMat,
      Math.cos(a) * 0.065,
      -0.01,
      Math.sin(a) * 0.065,
      0,
      -a,
      0.25,
    );
  }

  // Tapered transparent smoked-glass hopper
  const glassMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0xffd7a8,
        roughness: 0.1,
        metalness: 0.12,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xffd7a8,
        roughness: 0.04,
        metalness: 0,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
        envMapIntensity: 2.1,
        transmission: 0.65,
        thickness: 0.16,
        ior: 1.45,
      });

  const hopperGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.145, 0.0),
      new THREE.Vector2(0.19, 0.16),
      new THREE.Vector2(0.315, 0.42),
      new THREE.Vector2(0.338, 0.72),
    ],
    64,
  );
  const glassMesh = new THREE.Mesh(hopperGeo, glassMat);
  glassMesh.position.y = 0.955;
  glassMesh.renderOrder = 4;
  G.add(glassMesh);

  addMesh(G, new THREE.TorusGeometry(0.338, 0.008, 12, 56), steelMat, 0, 1.675, 0, PI / 2);

  // Chamfered lid with dual recessed finger slots (matching reference image)
  const lid = new THREE.Group();
  lid.position.y = 1.695;
  G.add(lid);
  addMesh(lid, Cyl(0.35, 0.34, 0.042, 56), blackMat, 0, 0, 0);
  addMesh(lid, new THREE.TorusGeometry(0.345, 0.007, 10, 56), brushMat, 0, 0.018, 0, PI / 2);
  addMesh(lid, Box(0.22, 0.014, 0.055), darkMat, 0, 0.02, -0.055);
  addMesh(lid, Box(0.22, 0.014, 0.055), darkMat, 0, 0.02, 0.055);

  /* ============ INSTANCED ROASTED COFFEE BEANS ============ */
  const bg = new THREE.SphereGeometry(1, 24, 18);
  const bp = bg.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i);
    const y = bp.getY(i) * 0.68;
    let z = bp.getZ(i) * 0.56;
    if (z > 0) {
      z -= 0.34 * Math.exp(-(y * y) / 0.012) * (1 - Math.min(1, Math.pow(Math.abs(x), 3)));
    }
    bp.setXYZ(i, x, y, z);
  }
  bg.computeVertexNormals();

  const BEAN_COUNT = 190;
  const bm = new THREE.InstancedMesh(
    bg,
    matStandard(0xffffff, 0.36, 0.02, { envMapIntensity: 1.5 }),
    BEAN_COUNT,
  );
  bm.castShadow = true;
  bm.frustumCulled = false;
  scene.add(bm);

  interface BeanDatum {
    f: THREE.Vector3;
    e: THREE.Vector3;
    d: number;
    ax: THREE.Vector3;
    sp: number;
    ph: number;
    s: number;
    layer: number;
  }

  const beanData: BeanDatum[] = [];
  const tempColor = new THREE.Color();
  for (let i = 0; i < BEAN_COUNT; i++) {
    const h = i / BEAN_COUNT; // orderly vertical stratification inside hopper
    const a = Math.random() * 6.283;
    const maxRad = 0.1 + 0.16 * h;
    const rad = Math.sqrt(Math.random()) * maxRad;
    beanData.push({
      f: new THREE.Vector3(
        (Math.random() - 0.5) * 2.4,
        1.96 + Math.random() * 0.85,
        (Math.random() - 0.4) * 1.65,
      ),
      e: new THREE.Vector3(Math.cos(a) * rad, 1.01 + h * 0.44, Math.sin(a) * rad),
      d: Math.random(),
      ax: new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5,
      ).normalize(),
      sp: 1 + Math.random() * 1.8,
      ph: Math.random() * 6.28,
      s: 0.88 + Math.random() * 0.28,
      layer: h,
    });
    tempColor.setHSL(0.052 + Math.random() * 0.028, 0.58, 0.11 + Math.random() * 0.09);
    bm.setColorAt(i, tempColor);
  }
  if (bm.instanceColor) bm.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();

  const updateBeans = (p: number, t: number, g: number) => {
    for (let i = 0; i < BEAN_COUNT; i++) {
      const b = beanData[i];
      // Beans enter hopper smoothly between p=0.02 and p=0.14
      const enter = clamp01((p - 0.02 - b.d * 0.055) / 0.075);
      const easeY = enter * enter;
      const easeXZ = smootherstep(Math.min(1, enter * 2.0));

      const fx = b.f.x + Math.sin(t * 0.42 + b.ph * 2) * 0.05;
      const fy = b.f.y + Math.sin(t * 0.68 + b.ph) * 0.06;
      const fz = b.f.z + Math.cos(t * 0.48 + b.ph) * 0.05;

      let x = fx + (b.e.x - fx) * easeXZ;
      let z = fz + (b.e.z - fz) * easeXZ;
      let y = fy + (b.e.y - fy) * easeY;

      // During grinding (g: 0 -> 1), beans gradually spiral downward into the central burr throat
      if (g > 0) {
        const sink = smootherstep(clamp01(g * 1.15 - b.layer * 0.15));
        const spiralAngle = sink * 4.5 + b.ph;
        const funnelPull = 1 - sink * 0.65;
        x = x * funnelPull + Math.cos(spiralAngle) * 0.03 * sink;
        z = z * funnelPull + Math.sin(spiralAngle) * 0.03 * sink;
        y -= sink * 0.58;
        if (g < 0.99 && enter >= 1 && !reduceMotion) {
          x += Math.sin(t * 44 + i) * 0.0025;
        }
      }

      // Shrink cleanly only once entering the steel burr throat below y = 0.97
      const throatFade = clamp01((y - 0.89) / 0.09);
      const scale = b.s * 0.041 * (1 + (1 - smoothstep(enter)) * 0.9) * throatFade;

      dummy.position.set(x, y, z);
      dummy.quaternion.setFromAxisAngle(
        b.ax,
        t * b.sp * 0.35 * (1 - enter) + enter * 5 + g * 8 + b.ph,
      );
      dummy.scale.setScalar(Math.max(scale, 0.00001));
      dummy.updateMatrix();
      bm.setMatrixAt(i, dummy.matrix);
    }
    bm.instanceMatrix.needsUpdate = true;
  };

  /* ============ GROUND COFFEE STREAM & PARTICLES ============ */
  const GRIND_COUNT = 740;
  const gpos = new Float32Array(GRIND_COUNT * 3);
  const gph: number[] = [];
  const gang: number[] = [];
  for (let i = 0; i < GRIND_COUNT; i++) {
    gph.push(Math.random());
    gang.push(Math.random() * PI * 2);
  }
  const gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.BufferAttribute(gpos, 3));
  const gmat = new THREE.PointsMaterial({
    color: 0x704322,
    size: 0.012,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const gpts = new THREE.Points(gg, gmat);
  gpts.frustumCulled = false;
  scene.add(gpts);

  // Subtle volumetric coffee-grounds stream cone emerging directly from the chute nozzle
  const makeGroundsTexture = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#3b2213';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 3200; i++) {
        ctx.fillStyle = Math.random() > 0.45 ? '#5c361d' : '#26140a';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  };
  const groundsTex = makeGroundsTexture();

  const grindConeMat = matStandard(0x4b2b17, 0.95, 0, {
    map: groundsTex,
    transparent: true,
    opacity: 0,
  });
  const grindCone = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.042, 0.145, 20), grindConeMat);
  grindCone.position.set(0, 0.515, 0.36);
  scene.add(grindCone);

  /* ============ PORTAFILTER (P) ============ */
  const P = new THREE.Group();
  scene.add(P);
  addMesh(P, Cyl(0.09, 0.075, 0.078), steelMat, 0, 0, 0);
  addMesh(P, new THREE.TorusGeometry(0.09, 0.0085, 12, 36), steelMat, 0, 0.038, 0, PI / 2);
  // Bottom spout
  addMesh(P, Cyl(0.02, 0.014, 0.065), steelMat, 0, -0.068, 0);
  // Handle collar & matte walnut/obsidian handle
  addMesh(P, Cyl(0.028, 0.028, 0.1), steelMat, 0, 0, 0.12, PI / 2);
  addMesh(P, Cyl(0.022, 0.027, 0.36), walnutMat, 0, 0, 0.28, PI / 2);
  addMesh(P, new THREE.SphereGeometry(0.029, 20, 14), steelMat, 0, 0, 0.46);

  // Freshly ground espresso pile inside portafilter basket
  const mound = addMesh(
    P,
    new THREE.SphereGeometry(1, 28, 18),
    matStandard(0x4a2a16, 0.94, 0, { map: groundsTex }),
    0,
    0.022,
    0,
  );

  /* ============ COMMERCIAL ESPRESSO MACHINE (Mc) ============ */
  const Mc = new THREE.Group();
  Mc.position.x = 5;
  scene.add(Mc);

  // Beveled matte charcoal side chassis matching second reference image
  const sideShape = new THREE.Shape();
  sideShape.moveTo(-0.48, 0.08);
  sideShape.lineTo(0.24, 0.08);
  sideShape.lineTo(0.24, 0.96);
  sideShape.lineTo(-0.42, 0.96);
  sideShape.lineTo(-0.56, 0.56);
  sideShape.closePath();
  const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: 1.24,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  sideGeo.rotateY(PI / 2);
  addMesh(Mc, sideGeo, blackMat, -0.62, 0, 0.0);

  // Brushed stainless steel front face
  addMesh(Mc, Box(1.04, 0.74, 0.026), brushMat, 0, 0.53, 0.235);

  // 4 machined cylindrical feet
  [
    [-0.5, -0.35],
    [0.5, -0.35],
    [-0.5, 0.56],
    [0.5, 0.56],
  ].forEach(([fx, fz]) => {
    addMesh(Mc, Cyl(0.048, 0.048, 0.06, 24), brushMat, fx, 0.03, fz);
  });

  // Full-width stainless steel drip tray
  addMesh(Mc, Box(1.28, 0.095, 0.58), brushMat, 0, 0.075, 0.42);

  // Perforated drip tray grate
  const makeDripTrayMap = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#252426';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#070606';
      for (let gx = 10; gx < 246; gx += 16) {
        for (let gy = 10; gy < 246; gy += 16) {
          ctx.beginPath();
          ctx.arc(gx, gy, 4.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3.2, 1.5);
    tex.anisotropy = maxAniso;
    return tex;
  };
  addMesh(
    Mc,
    Box(1.18, 0.008, 0.48),
    matStandard(0xffffff, 0.34, 0.78, { map: makeDripTrayMap() }),
    0,
    0.125,
    0.42,
  );

  // Top cup-warmer rail
  [-0.14, 0.14].forEach((z) => {
    addMesh(Mc, Cyl(0.009, 0.009, 1.02, 14), steelMat, 0, 1.03, -0.14 + z * 1.9, 0, 0, PI / 2);
    [-0.51, 0.51].forEach((x) => {
      addMesh(Mc, Cyl(0.009, 0.009, 0.075, 12), steelMat, x, 0.995, -0.14 + z * 1.9);
    });
  });

  // E61-inspired heavy commercial group head centered at (0, 0.65, 0.36)
  addMesh(Mc, Box(0.18, 0.14, 0.16), steelMat, 0, 0.67, 0.3);
  addMesh(Mc, Cyl(0.088, 0.102, 0.15, 36), steelMat, 0, 0.66, 0.36);
  addMesh(Mc, Cyl(0.072, 0.072, 0.04, 12), steelMat, 0, 0.755, 0.36);
  addMesh(Mc, Cyl(0.112, 0.112, 0.038, 36), steelMat, 0, 0.595, 0.36);
  addMesh(Mc, Cyl(0.095, 0.095, 0.018, 32), blackMat, 0, 0.576, 0.36);
  // Lower drain valve cylinder beneath group head (matches reference machine photo)
  addMesh(Mc, Cyl(0.026, 0.022, 0.16, 20), steelMat, 0, 0.47, 0.295);

  // Dual calibrated analog pressure gauges
  const makeDialTexture = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f2ece2';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#25201c';
      ctx.lineWidth = 3;
      for (let i = 0; i <= 24; i++) {
        const ang = -PI * 0.75 + (i / 24) * PI * 1.5;
        const inner = i % 4 === 0 ? 76 : 90;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(ang) * inner, 128 + Math.sin(ang) * inner);
        ctx.lineTo(128 + Math.cos(ang) * 108, 128 + Math.sin(ang) * 108);
        ctx.stroke();
      }
      ctx.strokeStyle = '#d9862b';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(128, 128, 96, -0.3, 0.55);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  };
  const dialMat = matStandard(0xffffff, 0.42, 0, { map: makeDialTexture() });

  const needles: THREE.Group[] = [];
  [-0.36, -0.21].forEach((gx) => {
    const gr = new THREE.Group();
    gr.position.set(gx, 0.42, 0.246);
    Mc.add(gr);
    addMesh(gr, Cyl(0.068, 0.068, 0.028, 32), steelMat, 0, 0, 0, PI / 2);
    addMesh(gr, Cyl(0.056, 0.056, 0.01, 32), dialMat, 0, 0, 0.015, PI / 2);
    const n = new THREE.Group();
    n.position.z = 0.023;
    gr.add(n);
    addMesh(n, Box(0.005, 0.044, 0.004), matStandard(0x111111, 0.5, 0), 0, 0.018, 0);
    needles.push(n);
  });

  // Front toggle switches (center brew switch animates on activation!)
  const brewToggle = addMesh(
    Mc,
    Cyl(0.011, 0.009, 0.052, 14),
    steelMat,
    -0.285,
    0.25,
    0.258,
    PI / 2 + 0.35,
  );
  addMesh(Mc, Cyl(0.011, 0.009, 0.052, 14), steelMat, -0.36, 0.25, 0.258, PI / 2);
  addMesh(Mc, Cyl(0.011, 0.009, 0.052, 14), steelMat, -0.21, 0.25, 0.258, PI / 2);

  // Side rotary steam knobs
  [-0.58, 0.58].forEach((x) => {
    addMesh(Mc, Cyl(0.044, 0.044, 0.045, 26), steelMat, x, 0.76, 0.02, 0, 0, PI / 2);
  });

  // Warm amber jewel LEDs
  const statusLeds = [-0.36, -0.21, -0.15, 0.22].map((x, idx) => {
    const m = amberEmit();
    addMesh(
      Mc,
      new THREE.SphereGeometry(0.012, 14, 10),
      m,
      x,
      idx < 2 ? 0.31 : 0.77,
      0.25,
    );
    return m;
  });

  // Twin side steam wands with dark rubber grip sleeves (matching second reference image)
  [-1, 1].forEach((s) => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [0.37, 0.73, 0.26],
        [0.44, 0.58, 0.33],
        [0.49, 0.4, 0.38],
        [0.52, 0.26, 0.42],
      ].map((a) => new THREE.Vector3(a[0] * s, a[1], a[2])),
    );
    addMesh(Mc, new THREE.TubeGeometry(curve, 32, 0.011, 10), steelMat);
    addMesh(Mc, Cyl(0.022, 0.022, 0.055, 16), steelMat, 0.37 * s, 0.75, 0.265, PI / 2);
    addMesh(Mc, Cyl(0.016, 0.016, 0.075, 16), blackMat, 0.37 * s, 0.75, 0.315, PI / 2);
    addMesh(Mc, Cyl(0.017, 0.015, 0.075, 14), blackMat, 0.44 * s, 0.56, 0.335, 0.22, 0, -0.22 * s);
  });

  /* ============ MATTE OBSIDIAN CUP & SAUCER (CP) ============ */
  const CP = new THREE.Group();
  CP.position.set(5, 0.128, 0.36);
  scene.add(CP);

  const cupMat = matStandard(0x1b1713, 0.62, 0.06, { side: THREE.DoubleSide });
  const lathe = (pts: [number, number][]) =>
    new THREE.LatheGeometry(
      pts.map((a) => new THREE.Vector2(a[0], a[1])),
      64,
    );

  // Saucer
  addMesh(
    CP,
    lathe([
      [0, 0],
      [0.2, 0],
      [0.245, 0.02],
      [0.258, 0.034],
      [0.246, 0.036],
      [0.2, 0.016],
      [0, 0.015],
    ]),
    cupMat,
  );

  // Stoneware cup body
  addMesh(
    CP,
    lathe([
      [0, 0],
      [0.062, 0],
      [0.078, 0.012],
      [0.105, 0.072],
      [0.132, 0.155],
      [0.136, 0.205],
      [0.126, 0.205],
      [0.121, 0.205],
      [0.11, 0.142],
      [0.072, 0.052],
      [0, 0.042],
    ]),
    cupMat,
    0,
    0.028,
    0,
  );

  // Handle
  addMesh(
    CP,
    new THREE.TorusGeometry(0.06, 0.013, 14, 32, PI * 1.28),
    cupMat,
    0.126,
    0.162,
    0,
    0,
    0,
    -0.64 * PI,
  );

  const cupContact = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.68),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  cupContact.rotation.x = -PI / 2;
  cupContact.position.set(5, 0.004, 0.36);
  scene.add(cupContact);

  // 1. Raw swirling espresso crema texture (shown during active pour)
  const makeCremaTexture = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const ctx = c.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(256, 256, 18, 256, 256, 256);
      g.addColorStop(0, '#eab67c');
      g.addColorStop(0.5, '#cc8940');
      g.addColorStop(0.84, '#8a4c20');
      g.addColorStop(1, '#582e12');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);

      ctx.globalAlpha = 0.38;
      for (let i = 0; i < 28; i++) {
        ctx.strokeStyle = i % 2 ? '#f7cf9c' : '#733e1b';
        ctx.lineWidth = 6 + Math.random() * 18;
        ctx.beginPath();
        for (let a = 0; a < 6.3; a += 0.15) {
          const r = 28 + a * 22 + Math.sin(a * 3 + i) * 14;
          ctx.lineTo(256 + Math.cos(a + i) * r * 0.72, 256 + Math.sin(a + i) * r * 0.72);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.5;
      for (let i = 0; i < 450; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? '#3d1d08' : '#e6b778';
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 512, Math.random() * 2.2, 0, 6.3);
        ctx.fill();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  };

  // 2. Specialty-coffee Rosetta + Heart Latte Art texture (1024x1024 crisp overhead centerpiece)
  const makeLatteArtTexture = () => {
    const S = 1024;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const ctx = c.getContext('2d');
    if (ctx) {
      const cx = S / 2;
      const cy = S / 2;

      // Rich caramel-espresso crema base with dark rim ring
      const base = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
      base.addColorStop(0, '#c8803c');
      base.addColorStop(0.58, '#ab642a');
      base.addColorStop(0.84, '#7d4019');
      base.addColorStop(0.95, '#53260e');
      base.addColorStop(1, '#3b1908');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);

      // Subtle natural crema mottling & micro-bubbles before milk pour
      ctx.save();
      for (let i = 0; i < 650; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 180 + Math.random() * 310;
        ctx.fillStyle =
          Math.random() > 0.45 ? 'rgba(232, 174, 108, 0.28)' : 'rgba(65, 28, 10, 0.34)';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 1.5 + Math.random() * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Soft warm caramel halo beneath milk pattern
      const halo = ctx.createRadialGradient(cx, cy + 20, 40, cx, cy + 20, 390);
      halo.addColorStop(0, 'rgba(246, 232, 212, 0.38)');
      halo.addColorStop(0.6, 'rgba(218, 166, 112, 0.22)');
      halo.addColorStop(1, 'rgba(171, 100, 42, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 490, 0, Math.PI * 2);
      ctx.fill();

      // Helper to draw symmetric rosetta leaf lobes
      const drawLeafPair = (
        yBase: number,
        spreadX: number,
        leafLen: number,
        leafThick: number,
        angleTilt: number,
        alpha: number,
      ) => {
        [-1, 1].forEach((side) => {
          ctx.save();
          ctx.translate(cx + side * 14, yBase);
          ctx.rotate(side * angleTilt);

          const grad = ctx.createLinearGradient(0, 0, side * leafLen, -leafLen * 0.2);
          grad.addColorStop(0, `rgba(252, 246, 236, ${alpha})`);
          grad.addColorStop(0.7, `rgba(244, 231, 212, ${alpha * 0.94})`);
          grad.addColorStop(1, `rgba(222, 194, 158, ${alpha * 0.72})`);
          ctx.fillStyle = grad;

          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(
            side * spreadX * 0.45,
            -leafThick * 1.15,
            side * leafLen * 0.85,
            -leafThick * 0.9,
            side * leafLen,
            -leafThick * 0.1,
          );
          ctx.bezierCurveTo(
            side * leafLen * 0.82,
            leafThick * 0.85,
            side * spreadX * 0.4,
            leafThick * 0.75,
            0,
            leafThick * 0.28,
          );
          ctx.closePath();
          ctx.fill();

          // Delicate dark-crema outline crease between petals
          ctx.strokeStyle = 'rgba(122, 62, 24, 0.26)';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.restore();
        });
      };

      // Stacked Rosetta base leaves (bottom to top)
      const leaves = [
        { y: 695, sx: 140, len: 255, th: 52, tilt: -0.26, a: 0.92 },
        { y: 625, sx: 155, len: 285, th: 54, tilt: -0.2, a: 0.95 },
        { y: 552, sx: 150, len: 270, th: 50, tilt: -0.14, a: 0.96 },
        { y: 482, sx: 135, len: 240, th: 46, tilt: -0.09, a: 0.97 },
        { y: 418, sx: 112, len: 200, th: 42, tilt: -0.04, a: 0.97 },
        { y: 360, sx: 88, len: 155, th: 36, tilt: 0.02, a: 0.98 },
      ];
      leaves.forEach((l) => drawLeafPair(l.y, l.sx, l.len, l.th, l.tilt, l.a));

      // Top Tulip Heart Crown
      ctx.save();
      ctx.translate(cx, 275);
      const heartGrad = ctx.createRadialGradient(0, -10, 12, 0, 10, 155);
      heartGrad.addColorStop(0, '#fffaf2');
      heartGrad.addColorStop(0.7, '#f5e7d2');
      heartGrad.addColorStop(1, '#dfc39e');
      ctx.fillStyle = heartGrad;
      ctx.beginPath();
      ctx.moveTo(0, 82);
      ctx.bezierCurveTo(-115, 22, -135, -75, -58, -96);
      ctx.bezierCurveTo(-18, -108, 0, -68, 0, -48);
      ctx.bezierCurveTo(0, -68, 18, -108, 58, -96);
      ctx.bezierCurveTo(135, -75, 115, 22, 0, 82);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 66, 26, 0.25)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      // Fine barista draw-through stem dividing the center smoothly
      const stemGrad = ctx.createLinearGradient(cx, 240, cx, 780);
      stemGrad.addColorStop(0, 'rgba(138, 72, 28, 0.65)');
      stemGrad.addColorStop(0.45, 'rgba(255, 249, 240, 0.92)');
      stemGrad.addColorStop(0.88, 'rgba(248, 236, 218, 0.85)');
      stemGrad.addColorStop(1, 'rgba(154, 84, 34, 0.35)');
      ctx.strokeStyle = stemGrad;
      ctx.lineCap = 'round';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx, 236);
      ctx.lineTo(cx, 775);
      ctx.stroke();

      // Subtle glossy highlight arc on the crema edge
      ctx.strokeStyle = 'rgba(255, 244, 226, 0.22)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, 468, -2.55, -1.65);
      ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  };

  const lg = new THREE.CircleGeometry(1, 64);
  lg.rotateX(-PI / 2);
  const liq = new THREE.Mesh(lg, matStandard(0xffffff, 0.28, 0, { map: makeCremaTexture() }));
  CP.add(liq);

  const latteMat = matStandard(0xffffff, 0.24, 0, {
    map: makeLatteArtTexture(),
    transparent: true,
    opacity: 0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const latteArtMesh = new THREE.Mesh(lg, latteMat);
  latteArtMesh.visible = false;
  CP.add(latteArtMesh);

  /* ============ POUR STREAM, IMPACT RING & DRIP ============ */
  const streamMat = matStandard(0x9a5422, 0.08, 0.02, {
    emissive: 0x52260a,
    emissiveIntensity: 0.92,
  });
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0052, 1, 14), streamMat);
  scene.add(stream);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.011, 0.021, 28),
    new THREE.MeshBasicMaterial({
      color: 0xf2c68d,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    }),
  );
  ring.rotation.x = -PI / 2;
  scene.add(ring);

  const drip = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 10), streamMat);
  scene.add(drip);

  /* ============ RISING STEAM SPRITES ============ */
  const makeSteamTexture = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,255,255,0.9)');
      g.addColorStop(0.4, 'rgba(255,244,228,0.48)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(c);
  };
  const pt = makeSteamTexture();
  const steam: { sp: THREE.Sprite; ph: number; dx: number }[] = [];
  for (let i = 0; i < 44; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: pt,
        color: 0xffebd2,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.NormalBlending,
      }),
    );
    scene.add(sp);
    steam.push({ sp, ph: Math.random(), dx: Math.random() * 6.28 });
  }

  /* ============ AMBIENT ROASTERY DUST ============ */
  const DUST_COUNT = 220;
  const dpos = new Float32Array(DUST_COUNT * 3);
  for (let i = 0; i < DUST_COUNT; i++) {
    dpos[i * 3] = -2 + Math.random() * 9;
    dpos[i * 3 + 1] = Math.random() * 3;
    dpos[i * 3 + 2] = -1 + Math.random() * 3.5;
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(
    dg,
    new THREE.PointsMaterial({
      color: 0xffc07a,
      size: 0.013,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  dust.frustumCulled = false;
  scene.add(dust);

  /* ============ CINEMATIC CAMERA PATH (Including Final Overhead Cup Reveal) ============ */
  const K: [number, [number, number, number], [number, number, number]][] = [
    [0.0, [0.35, 1.72, 2.08], [0.0, 1.98, 0.05]], // 01 Origin: floating beans above open hopper
    [0.12, [0.22, 1.66, 1.62], [0.0, 1.4, 0.05]], // Beans funneling into smoked-glass hopper
    [0.23, [0.78, 1.08, 1.5], [0.0, 0.92, 0.14]], // 02 Grind: burrs engage, beans spiral down
    [0.34, [0.64, 0.68, 1.18], [0.0, 0.48, 0.34]], // Close-up: chute pouring coffee grounds into portafilter
    [0.44, [2.35, 0.9, 1.85], [2.4, 0.56, 0.32]], // Portafilter traveling smoothly across to machine
    [0.54, [5.46, 0.78, 1.38], [5.0, 0.57, 0.35]], // 03 Extract: portafilter inserting & locking into group head
    [0.63, [5.32, 0.54, 1.12], [5.0, 0.38, 0.36]], // Gauges hit 9 bar, caramel espresso stream starts
    [0.74, [5.18, 0.44, 0.96], [5.0, 0.25, 0.36]], // 04 Pour: rich espresso filling cup & forming crema
    [0.84, [5.14, 0.58, 1.78], [5.0, 0.2, 1.05]], // Cup glides forward onto dark slate surface
    [0.91, [5.04, 0.95, 1.56], [5.0, 0.14, 1.34]], // Camera rises smoothly toward top-down angle
    [0.96, [5.0, 1.12, 1.37], [5.0, 0.14, 1.34]], // 05 Serve: direct overhead reveal of latte art
    [1.0, [5.0, 1.12, 1.37], [5.0, 0.14, 1.34]], // Hold final overhead composition cleanly
  ];

  const cpc = new THREE.CatmullRomCurve3(
    K.map((k) => new THREE.Vector3(...k[1])),
    false,
    'centripetal',
  );
  const lkc = new THREE.CatmullRomCurve3(
    K.map((k) => new THREE.Vector3(...k[2])),
    false,
    'centripetal',
  );

  // Pre-allocated scratch vectors (Zero GC inside render loop)
  const _camPos = new THREE.Vector3();
  const _lookPos = new THREE.Vector3();
  const _viewDir = new THREE.Vector3();

  let narrowPullback = 0;

  const camAt = (p: number) => {
    let i = 0;
    while (i < K.length - 2 && p > K[i + 1][0]) i++;
    const segSpan = K[i + 1][0] - K[i][0];
    const t = segSpan > 0 ? clamp01((p - K[i][0]) / segSpan) : 0;
    const u = (i + t) / (K.length - 1);
    cpc.getPoint(u, _camPos);
    lkc.getPoint(u, _lookPos);
  };

  /* ============ POINTER PARALLAX ============ */
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerX = 0;
  let pointerY = 0;

  const onPointerMove = (e: PointerEvent) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    pointerTargetX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerTargetY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  /* ============ UPDATE LOOP ============ */
  const update = (p: number, t: number, dt: number) => {
    // 1. Lid Choreography: open for floating beans -> lowers onto hopper (p = 0.14..0.19)
    const lidOpen = 1 - smootherstep(clamp01((p - 0.13) / 0.06));
    lid.position.set(0.75 * lidOpen, 1.695 + 0.24 * lidOpen, 0.35 * lidOpen);
    lid.rotation.set(0.45 * lidOpen, 0, -0.55 * lidOpen);

    // 2. Grinding Progress (p: 0.205 -> 0.365)
    const g = clamp01((p - 0.205) / 0.16);
    const grinding = g > 0 && g < 1;

    updateBeans(p, t, g);

    rg.rotation.y = g * 28;
    burrRotor.rotation.y = -g * 44;
    G.position.x = grinding && !reduceMotion ? Math.sin(t * 74) * 0.0018 : 0;

    // Grinder front amber LEDs light up sequentially as grinding runs
    leds.forEach((m, i) => {
      const activeGlow = grinding ? 2.1 + Math.sin(t * 8 + i * 1.4) * 0.45 : p >= 0.365 ? 0.55 : 0.3;
      m.emissiveIntensity = activeGlow;
    });

    // 3. Ground Coffee Stream & Particles (p: 0.21 -> 0.37)
    const groundsFlow = smoothstep(clamp01((p - 0.21) / 0.02)) * (1 - smoothstep(clamp01((p - 0.355) / 0.02)));
    gmat.opacity = groundsFlow * 0.92;
    grindConeMat.opacity = groundsFlow * 0.72;
    grindCone.visible = groundsFlow > 0.01;
    grindCone.position.set(G.position.x, 0.515, 0.355);

    if (groundsFlow > 0.01) {
      for (let i = 0; i < GRIND_COUNT; i++) {
        const u = (t * 1.55 + gph[i]) % 1;
        const spread = 0.008 + u * 0.032;
        gpos[i * 3] = Math.cos(gang[i] + u * 4) * spread + G.position.x;
        gpos[i * 3 + 1] = 0.59 - u * 0.15;
        gpos[i * 3 + 2] = 0.345 + Math.sin(gang[i] + u * 4) * spread * 0.8 + u * 0.015;
      }
      gg.attributes.position.needsUpdate = true;
    }

    // 4. Portafilter Physical Sequence:
    //    Resting on side stand -> docks under grinder chute -> collects grounds -> travels to machine -> inserts up -> twists to lock!
    const dockMove = smootherstep(clamp01((p - 0.14) / 0.065)); // 0.14..0.205
    const pullOut = smootherstep(clamp01((p - 0.385) / 0.03)); // 0.385..0.415
    const travel = smootherstep(clamp01((p - 0.41) / 0.095)); // 0.41..0.505
    const insertUp = smootherstep(clamp01((p - 0.515) / 0.028)); // 0.515..0.543
    const lockTwist = smootherstep(clamp01((p - 0.545) / 0.032)); // 0.545..0.577

    if (p < 0.385) {
      // Rest on side stand -> smoothly dock into grinder forks
      const px = 0.66 * (1 - dockMove);
      const py = 0.075 + (0.44 - 0.075) * dockMove + 0.09 * Math.sin(PI * dockMove);
      const pz = 0.22 + (0.36 - 0.22) * dockMove;
      P.position.set(px, py, pz);
      P.rotation.y = -0.35 * (1 - dockMove);
    } else if (p < 0.515) {
      // Pull out from grinder forks -> smooth arc over to espresso machine group head approach
      const px = 5.0 * travel;
      const py = 0.44 + 0.075 * travel + 0.22 * Math.sin(PI * travel);
      const pz = 0.36 + 0.16 * pullOut * (1 - travel);
      P.position.set(px, py, pz);
      P.rotation.y = 0.52 * travel; // Pre-angled left-front ready for bayonet insertion
    } else {
      // Upward insertion into group head bayonet + twist to center lock (remains locked!)
      const py = 0.515 + (0.578 - 0.515) * insertUp;
      P.position.set(5.0, py, 0.36);
      P.rotation.y = 0.52 * (1 - lockTwist);
    }

    // Coffee mound grows inside portafilter basket during grind, hidden once inserted inside group head
    const moundBuild = smootherstep(clamp01((p - 0.215) / 0.15));
    const moundPack = clamp01((p - 0.365) / 0.03);
    mound.visible = p > 0.21 && p < 0.54;
    mound.scale.set(
      0.084,
      0.002 + 0.042 * moundBuild - 0.008 * moundPack,
      0.084,
    );
    mound.position.y = 0.022 + 0.01 * moundBuild;

    // 5. Espresso Machine Activation, Toggle Switch & 9-Bar Pressure Gauges
    const machineOn = smoothstep(clamp01((p - 0.56) / 0.035));
    const pressureRamp = smoothstep(clamp01((p - 0.565) / 0.045));
    const pressureEase = smoothstep(clamp01((p - 0.785) / 0.05));
    const pressureLevel = pressureRamp * (1 - pressureEase * 0.75);

    brewToggle.rotation.x = PI / 2 + 0.35 - 0.7 * machineOn;

    needles.forEach((n, idx) => {
      const targetAngle = idx === 0 ? 1.5 - pressureLevel * 1.9 : 2.1 - pressureLevel * 2.55;
      n.rotation.z =
        targetAngle + (reduceMotion ? 0 : Math.sin(t * 14) * 0.012 * pressureLevel);
    });

    statusLeds.forEach((m) => {
      m.emissiveIntensity = 0.22 + machineOn * 2.25 * (0.92 + 0.08 * Math.sin(t * 5));
    });

    // 6. Cup Liquid Fill, Swirling Crema & Latte Art Bloom
    const cupFill = smoothstep(clamp01((p - 0.585) / 0.2)); // 0.585..0.785
    const ly = 0.072 + cupFill * 0.104;
    const rad = Math.max(0.012, 0.068 + (ly - 0.072) * 0.45);
    liq.visible = cupFill > 0.002;
    liq.position.y = ly;
    liq.scale.set(rad, 1, rad);
    liq.rotation.y = p * 2.2;

    // Rosetta latte art blooms smoothly as extraction completes and cup glides forward
    const latteReveal = smootherstep(clamp01((p - 0.77) / 0.09));
    latteArtMesh.visible = latteReveal > 0.005 && cupFill > 0.002;
    latteArtMesh.position.y = ly + 0.0012;
    latteArtMesh.scale.set(rad, 1, rad);
    // Align rosetta stem cleanly upright toward the overhead camera
    latteArtMesh.rotation.y = 0.42 * (1 - smootherstep(clamp01((p - 0.81) / 0.09)));
    latteMat.opacity = latteReveal;

    // 7. Continuous Caramel Espresso Stream & Impact Ring
    const streamWeight =
      smoothstep(clamp01((p - 0.585) / 0.02)) *
      (1 - smoothstep(clamp01((p - 0.77) / 0.022)));
    const spoutTipY = 0.478;
    const cupSurfaceWorldY = CP.position.y + ly;
    const streamLen = Math.max(0.01, spoutTipY - cupSurfaceWorldY);
    stream.visible = ring.visible = streamWeight > 0.01;
    stream.scale.set(
      streamWeight * (1 + (reduceMotion ? 0 : 0.12 * Math.sin(t * 42))),
      streamLen,
      streamWeight * (1 + (reduceMotion ? 0 : 0.12 * Math.cos(t * 38))),
    );
    stream.position.set(5.0, cupSurfaceWorldY + streamLen / 2, 0.36);

    ring.position.set(5.0, cupSurfaceWorldY + 0.003, 0.36);
    ring.scale.setScalar(1 + (reduceMotion ? 0.2 : 0.45 * Math.abs(Math.sin(t * 13))));

    // Pre-infusion single drop right before main stream
    drip.visible = p > 0.568 && p < 0.592;
    drip.position.set(5.0, spoutTipY - ((t * 2.4) % 1) * 0.18, 0.36);

    // 8. Final Cup Glide from Drip Tray onto Studio Slate Surface (p: 0.79 -> 0.88)
    const cupGlide = smootherstep(clamp01((p - 0.795) / 0.085));
    const cupDrop = smootherstep(clamp01((p - 0.82) / 0.055));
    CP.position.set(
      5.0,
      0.128 - 0.123 * cupDrop,
      0.36 + cupGlide * 0.98,
    );
    // Keep handle oriented cleanly to the right (classic specialty coffee photography framing!)
    CP.rotation.y = -0.18 * (1 - cupGlide);

    (cupContact.material as THREE.MeshBasicMaterial).opacity = cupDrop * 0.85;
    cupContact.position.set(CP.position.x, 0.004, CP.position.z);

    // 9. Gentle Rising Steam (keeps delicate ambiance without obscuring overhead latte art)
    const steamAmt =
      0.32 * clamp01((p - 0.64) / 0.16) + 0.48 * clamp01((p - 0.82) / 0.1);
    const overheadFade = 1 - 0.45 * clamp01((p - 0.91) / 0.07);
    steam.forEach((s) => {
      const u = (t * 0.11 + s.ph) % 1;
      s.sp.position.set(
        CP.position.x + Math.sin(u * 5 + s.dx) * 0.045 * (0.4 + u * 1.8),
        CP.position.y + 0.25 + u * 0.52,
        CP.position.z + Math.cos(u * 4 + s.dx) * 0.03,
      );
      s.sp.scale.setScalar(0.085 + u * 0.3);
      (s.sp.material as THREE.SpriteMaterial).opacity =
        Math.sin(u * PI) * 0.21 * steamAmt * overheadFade;
    });

    // 10. Ambient Dust Drift
    if (!reduceMotion) {
      for (let i = 0; i < DUST_COUNT; i++) {
        dpos[i * 3 + 1] += dt * 0.05;
        if (dpos[i * 3 + 1] > 3) dpos[i * 3 + 1] = 0;
      }
      dg.attributes.position.needsUpdate = true;
    }

    // 11. Damped Pointer Parallax (gently eased off during final locked overhead composition)
    const parallaxFade = 1 - smootherstep(clamp01((p - 0.88) / 0.08));
    pointerX = THREE.MathUtils.damp(pointerX, pointerTargetX, 4.5, dt);
    pointerY = THREE.MathUtils.damp(pointerY, pointerTargetY, 4.5, dt);

    // 12. Camera & Studio Lights Follow Focus
    camAt(p);
    if (narrowPullback > 0) {
      const overheadMobileLift = smootherstep(clamp01((p - 0.88) / 0.08));
      _lookPos.z += 0.14 * overheadMobileLift;
      _camPos.z += 0.14 * overheadMobileLift;
      _viewDir.subVectors(_camPos, _lookPos).normalize();
      _camPos.addScaledVector(_viewDir, narrowPullback);
    }
    cam.position.copy(_camPos);
    if (!reduceMotion) {
      cam.position.x += (Math.sin(t * 0.3) * 0.009 + pointerX * 0.028) * parallaxFade;
      cam.position.y += -pointerY * 0.02 * parallaxFade;
    }
    cam.lookAt(_lookPos);

    key.position.set(_lookPos.x + 2.2, _lookPos.y + 3.2, _lookPos.z + 2.0);
    key.target.position.copy(_lookPos);
    rim.position.set(_lookPos.x - 1.4, _lookPos.y + 0.95, _lookPos.z - 1.2);
    fill.position.set(_lookPos.x + 0.65, _lookPos.y + 0.72, _lookPos.z + 0.95);
    accent.position.set(_lookPos.x + 1.6, _lookPos.y + 0.45, _lookPos.z - 0.4);

    // Overhead studio beauty light gently rises during final cup reveal
    const overheadBoost = smootherstep(clamp01((p - 0.84) / 0.12));
    overheadSpot.position.set(CP.position.x - 0.25, 1.35, CP.position.z - 0.2);
    overheadSpot.intensity = 1.65 * overheadBoost;

    pool.position.set(CP.position.x, 0.002, CP.position.z);
  };

  /* ============ SIZING & SHADER PRE-WARM ============ */
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const a = w / Math.max(1, h);
    renderer.setSize(w, h, false);
    cam.aspect = a;
    cam.fov = a < 1 ? Math.min(56, 34 + (1 / a - 1) * 22) : 34;
    narrowPullback = a < 0.85 ? (0.85 - a) * 0.42 : 0;
    cam.updateProjectionMatrix();
  };

  resize();

  if (!isSoftwareGl) {
    renderer.compile(scene, cam);
  }

  /* ============ CONTEXT LOSS LISTENERS ============ */
  let contextLost = false;
  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
    callbacks.onWebGLError?.();
  };
  const onContextRestored = () => {
    contextLost = false;
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  /* ============ ANIMATION LOOP ============ */
  let targetProgress = 0;
  let curProgress = 0;
  let lastChapter = -1;
  let rafId = 0;
  let timeoutId = 0;
  let disposed = false;
  let notifiedReady = false;

  const t0 = performance.now();
  let prev = t0;

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    } else {
      timeoutId = window.setTimeout(cb, 80);
    }
  };

  const chapterFor = (p: number) =>
    p < 0.16 ? 0 : p < 0.4 ? 1 : p < 0.6 ? 2 : p < 0.81 ? 3 : 4;

  const tick = (now = performance.now()) => {
    if (disposed || contextLost) return;

    const t = (now - t0) / 1000;
    const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
    prev = now;

    curProgress = reduceMotion
      ? targetProgress
      : THREE.MathUtils.damp(curProgress, targetProgress, 6.2, dt);
    if (Math.abs(targetProgress - curProgress) < 0.00008) {
      curProgress = targetProgress;
    }

    update(curProgress, t, dt);
    renderer.render(scene, cam);

    if (!notifiedReady) {
      notifiedReady = true;
      callbacks.onReady?.();
    }

    const idx = chapterFor(curProgress);
    if (idx !== lastChapter) {
      lastChapter = idx;
    }
    callbacks.onFrame?.(curProgress, idx);

    if (isSoftwareGl) {
      afterDraw(() => {
        if (!disposed) tick(performance.now());
      });
    } else {
      rafId = requestAnimationFrame(tick);
    }
  };

  rafId = requestAnimationFrame(tick);

  return {
    setTargetProgress: (p: number) => {
      targetProgress = clamp01(p);
    },
    resize,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Sprite) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            const std = m as THREE.MeshStandardMaterial;
            std.map?.dispose();
            std.roughnessMap?.dispose();
            m.dispose();
          });
        }
      });
      envRT.dispose();
      contactTex.dispose();
      groundsTex.dispose();
      pt.dispose();
      renderer.dispose();
    },
  };
}
