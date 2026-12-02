import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Layers, RotateCcw } from 'lucide-react';
import { CustomAgentBlueprint } from '../types/agentStudio';
import { BRAIN_TIERS, CATEGORY_META } from '../data/agentTemplates';

interface ThreeStudioViewProps {
  agents: CustomAgentBlueprint[];
  onSelectAgentForEdit?: (agent: CustomAgentBlueprint) => void;
}

interface InspectedEntity {
  id: string;
  title: string;
  subtitle: string;
  detail: string;
}

type CameraPresetKey = 'overview' | 'hardware' | 'agents' | 'cloud';

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  overview: { pos: [14, 10, 16], target: [0, 1.4, 0], label: 'نظرة شاملة' },
  hardware: { pos: [-9, 6.5, 9.5], target: [-2.5, 1.3, 0], label: 'العتاد المحلي' },
  agents: { pos: [0, 12.5, 11], target: [0, 1.2, 0], label: 'حلقة الوكلاء' },
  cloud: { pos: [7, 8.5, -9], target: [0, 4.0, 0], label: 'الامتداد السحابي' },
};

// Reusable scratch math objects outside render loop (Zero GC)
const _scratchVec = new THREE.Vector3();

function createArchitecturalFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0c1220';
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
    ctx.lineWidth = 1;
    const step = 32;
    for (let i = 0; i <= 1024; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 1024);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(1024, i);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
    ctx.lineWidth = 2;
    const major = 128;
    for (let i = 0; i <= 1024; i += major) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 1024);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(1024, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.28)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addContactShadow(
  parent: THREE.Group,
  shadowTex: THREE.CanvasTexture,
  radius: number
): void {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const plane = new THREE.Mesh(geo, mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.015;
  parent.add(plane);
}

// Composite 8-part Server Tower assembly (bottom-center pivot)
function buildServerAssembly(
  shadowTex: THREE.CanvasTexture,
  entityMeta: InspectedEntity
): THREE.Group {
  const group = new THREE.Group();
  group.userData = { entity: entityMeta, baseY: 0, layerIndex: 0 };

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.78,
    roughness: 0.34,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.55,
    roughness: 0.58,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    metalness: 0.3,
    roughness: 0.25,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.35,
  });
  const bayMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.2,
    roughness: 0.78,
  });

  // 1. Base Plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 2.2), bayMat);
  plinth.position.y = 0.09;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // 2. Main Chassis Body (Beveled Extrude)
  const shape = new THREE.Shape();
  shape.moveTo(-0.85, -0.85);
  shape.lineTo(0.85, -0.85);
  shape.lineTo(0.85, 0.85);
  shape.lineTo(-0.85, 0.85);
  shape.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 2.8,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  bodyGeo.rotateX(-Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, chassisMat);
  body.position.y = 0.18;
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData = { explodeOffset: 0.4 };
  group.add(body);

  // 3-5. Three Hot-Swap Drive Bays (Disk 0, NVMe 256GB, Disk 2)
  for (let i = 0; i < 3; i++) {
    const bay = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.42, 0.14), bayMat);
    bay.position.set(0, 0.65 + i * 0.55, 0.92);
    bay.userData = { explodeOffset: 0.8 + i * 0.25 };
    group.add(bay);
  }

  // 6. Vertical Status Strip
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 0.08), accentMat);
  strip.position.set(0.76, 1.55, 0.94);
  strip.userData = { explodeOffset: 1.0 };
  group.add(strip);

  // 7. Top Cooling Louver Crown
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.2, 1.55), bezelMat);
  crown.position.y = 3.12;
  crown.castShadow = true;
  crown.userData = { explodeOffset: 1.8 };
  group.add(crown);

  // 8. Top Acoustic Cap
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.12, 6), accentMat);
  cap.position.y = 3.28;
  cap.userData = { explodeOffset: 2.3 };
  group.add(cap);

  addContactShadow(group, shadowTex, 1.8);
  return group;
}

// Composite 6-part Laptop assembly (bottom-center pivot)
function buildLaptopAssembly(
  shadowTex: THREE.CanvasTexture,
  entityMeta: InspectedEntity
): THREE.Group {
  const group = new THREE.Group();
  group.userData = { entity: entityMeta, baseY: 0, layerIndex: 1 };

  const deckMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.85,
    roughness: 0.24,
  });
  const keysMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.15,
    roughness: 0.72,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    metalness: 0.2,
    roughness: 0.15,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.25,
  });

  // 1. Pedestal Stand
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.24, 6), keysMat);
  stand.position.y = 0.12;
  stand.castShadow = true;
  group.add(stand);

  // 2. Aluminum Base Deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 1.45), deckMat);
  deck.position.y = 0.3;
  deck.castShadow = true;
  deck.userData = { explodeOffset: 0.45 };
  group.add(deck);

  // 3. Keyboard Tray
  const kb = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.04, 0.72), keysMat);
  kb.position.set(0, 0.37, -0.15);
  kb.userData = { explodeOffset: 0.75 };
  group.add(kb);

  // 4. Trackpad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.42), deckMat);
  pad.position.set(0, 0.37, 0.44);
  pad.userData = { explodeOffset: 0.75 };
  group.add(pad);

  // 5. Display Lid (Angled)
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.36, -0.7);
  lidGroup.rotation.x = -0.26;
  lidGroup.userData = { explodeOffset: 1.35 };

  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 0.07), deckMat);
  lidBack.position.y = 0.68;
  lidBack.castShadow = true;
  lidGroup.add(lidBack);

  // 6. Glass Display Panel
  const display = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.18), screenMat);
  display.position.set(0, 0.68, 0.04);
  lidGroup.add(display);

  group.add(lidGroup);
  addContactShadow(group, shadowTex, 1.5);
  return group;
}

// Composite 5-part Mobile Node assembly
function buildMobileAssembly(
  shadowTex: THREE.CanvasTexture,
  entityMeta: InspectedEntity
): THREE.Group {
  const group = new THREE.Group();
  group.userData = { entity: entityMeta, baseY: 0, layerIndex: 1 };

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.72,
    roughness: 0.3,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    metalness: 0.15,
    roughness: 0.12,
    emissive: 0x0d9488,
    emissiveIntensity: 0.25,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.2,
    roughness: 0.75,
  });

  // 1. Cradle Dock Base
  const dock = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.16, 16), baseMat);
  dock.position.y = 0.08;
  dock.castShadow = true;
  group.add(dock);

  // 2. Phone Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.45, 0.1), frameMat);
  body.position.y = 0.88;
  body.rotation.x = -0.15;
  body.castShadow = true;
  body.userData = { explodeOffset: 0.6 };
  group.add(body);

  // 3. Screen Glass
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 1.32), glassMat);
  screen.position.set(0, 0.88, 0.055);
  screen.rotation.x = -0.15;
  screen.userData = { explodeOffset: 0.9 };
  group.add(screen);

  // 4. Camera Bump Island
  const bump = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.04), baseMat);
  bump.position.set(-0.2, 1.32, -0.06);
  bump.rotation.x = -0.15;
  bump.userData = { explodeOffset: 1.1 };
  group.add(bump);

  // 5. Status Beacon Ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.03, 12, 24),
    glassMat
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.18;
  ring.userData = { explodeOffset: 0.3 };
  group.add(ring);

  addContactShadow(group, shadowTex, 0.95);
  return group;
}

// Composite 5-part Cloud / Gemini Core Pedestal
function buildCloudCoreAssembly(
  shadowTex: THREE.CanvasTexture,
  entityMeta: InspectedEntity
): THREE.Group {
  const group = new THREE.Group();
  group.userData = { entity: entityMeta, baseY: 0, layerIndex: 2 };

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.4,
    roughness: 0.65,
  });
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b82f6,
    metalness: 0.25,
    roughness: 0.12,
    clearcoat: 1.0,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.35,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.9,
    roughness: 0.18,
  });

  // 1. Stepped Base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.45, 0.28, 8), stoneMat);
  base.position.y = 0.14;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 2. Central Conduit Column
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.2, 8), stoneMat);
  col.position.y = 1.38;
  col.castShadow = true;
  col.userData = { explodeOffset: 0.5 };
  group.add(col);

  // 3. Geodesic Gemini Core
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.78, 1), crystalMat);
  core.position.y = 3.2;
  core.castShadow = true;
  core.userData = { explodeOffset: 1.4, spinSpeed: 0.45 };
  group.add(core);

  // 4-5. Dual Orbital Rings
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.045, 16, 48), ringMat);
  ring1.position.y = 3.2;
  ring1.rotation.x = Math.PI / 3;
  ring1.userData = { explodeOffset: 1.8, spinAxis: 'y', spinSpeed: 0.35 };
  group.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.035, 16, 48), ringMat);
  ring2.position.y = 3.2;
  ring2.rotation.y = Math.PI / 4;
  ring2.rotation.x = -Math.PI / 4;
  ring2.userData = { explodeOffset: 2.1, spinAxis: 'x', spinSpeed: -0.25 };
  group.add(ring2);

  addContactShadow(group, shadowTex, 1.7);
  return group;
}

// Composite 4-part Custom Agent Pod
function buildAgentPodAssembly(
  agent: CustomAgentBlueprint,
  shadowTex: THREE.CanvasTexture
): THREE.Group {
  const categoryColors: Record<CustomAgentBlueprint['category'], number> = {
    app_builder: 0x2563eb,
    automation: 0x059669,
    research: 0xd97706,
    data_memory: 0x0284c7,
    governance: 0xdc2626,
  };
  const accentHex = categoryColors[agent.category] ?? 0x2563eb;

  const entityMeta: InspectedEntity = {
    id: agent.id,
    title: agent.titleAr,
    subtitle: `${CATEGORY_META[agent.category].labelAr} · ${BRAIN_TIERS[agent.brainTier].model}`,
    detail: `${agent.connectors.length} موصلات · ${agent.skills.length} مهارات · ${agent.goalAr}`,
  };

  const group = new THREE.Group();
  group.userData = { entity: entityMeta, agent, baseY: 0, layerIndex: 1 };

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.55,
    roughness: 0.45,
  });
  const podMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    metalness: 0.35,
    roughness: 0.25,
    emissive: accentHex,
    emissiveIntensity: 0.22,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.85,
    roughness: 0.2,
  });

  // 1. Hexagonal Plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.2, 6), baseMat);
  plinth.position.y = 0.1;
  plinth.castShadow = true;
  group.add(plinth);

  // 2. Agent Core Prism
  const prism = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.95, 6), podMat);
  prism.position.y = 0.68;
  prism.castShadow = true;
  prism.userData = { explodeOffset: 0.7 };
  group.add(prism);

  // 3. Connector Collar Ring
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 12, 24), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.18;
  collar.userData = { explodeOffset: 1.1 };
  group.add(collar);

  // 4. Antenna / Signal Beacon
  const mast = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 6), trimMat);
  mast.position.y = 1.48;
  mast.userData = { explodeOffset: 1.5 };
  group.add(mast);

  addContactShadow(group, shadowTex, 1.0);
  return group;
}

export const ThreeStudioView: React.FC<ThreeStudioViewProps> = ({
  agents,
  onSelectAgentForEdit,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [explodeFactor, setExplodeFactor] = useState<number>(0);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('overview');
  const [inspected, setInspected] = useState<InspectedEntity>({
    id: 'core',
    title: 'النواة الهجينة aq-mesh-net + السحابة',
    subtitle: 'الشبكة الموحدة للوكلاء والموصلات',
    detail: 'انقر على أي جهاز أو كبسولة وكيل في المشهد لمعاينة مكوناته وموصلاته، أو اسحب شريط التفكيك المعماري.',
  });

  // Mutable refs so React UI updates never tear down the WebGL context
  const explodeTargetRef = useRef<number>(0);
  const wireframeRef = useRef<boolean>(false);
  const presetTriggerRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(14, 10, 16),
    target: new THREE.Vector3(0, 1.4, 0),
  });
  const agentsRef = useRef<CustomAgentBlueprint[]>(agents);
  const onSelectAgentRef = useRef(onSelectAgentForEdit);

  useEffect(() => {
    explodeTargetRef.current = explodeFactor;
  }, [explodeFactor]);

  useEffect(() => {
    wireframeRef.current = wireframe;
  }, [wireframe]);

  useEffect(() => {
    agentsRef.current = agents;
  }, [agents]);

  useEffect(() => {
    onSelectAgentRef.current = onSelectAgentForEdit;
  }, [onSelectAgentForEdit]);

  const applyCameraPreset = (key: CameraPresetKey) => {
    setActivePreset(key);
    const p = CAMERA_PRESETS[key];
    presetTriggerRef.current = {
      active: true,
      pos: new THREE.Vector3(...p.pos),
      target: new THREE.Vector3(...p.target),
    };
  };

  const agentsSignature = agents
    .map((a) => `${a.id}:${a.category}:${a.titleAr}:${a.connectors.length}`)
    .join('|');

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    // Detect software WebGL safely
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 680;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);
    scene.fog = new THREE.FogExp2(0x0b1120, 0.022);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 150);
    camera.position.set(14, 10, 16);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 5;
    controls.maxDistance = 36;
    controls.target.set(0, 1.4, 0);

    controls.addEventListener('start', () => {
      presetTriggerRef.current.active = false;
    });

    // Studio Lighting (Warm key + Cool Hemisphere fill)
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.7);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.2);
    keyLight.position.set(10, 16, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -14;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -14;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 42;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Architectural Blueprint Ground Plane
    const floorTex = createArchitecturalFloorTexture();
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const floorGeo = new THREE.PlaneGeometry(70, 70);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.88,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const shadowTex = createContactShadowTexture();

    // Central Cloud & Mesh Core
    const cloudCore = buildCloudCoreAssembly(shadowTex, {
      id: 'core',
      title: 'النواة الهجينة aq-mesh-net + السحابة',
      subtitle: 'Gemini 4 Hydrogen · Gemini 3.8 Live · NetBird Mesh',
      detail: 'حلقة الوصل بين الأجهزة المحلية (Ollama) والخدمات السحابية (Google / Microsoft / Hostinger).',
    });
    cloudCore.position.set(0, 0, 0);
    scene.add(cloudCore);

    // Hardware Assemblies
    const serverGroup = buildServerAssembly(shadowTex, {
      id: 'server',
      title: 'السيرفر الرئيسي Unified-EngineHG',
      subtitle: 'i5-9500TE · 24 GB RAM · Docker + Dify + n8n + AFFiNE',
      detail: 'عقل التنفيذ المستمر 24/7 مع عزل D:\\DockerData ومساحة 256 GB NVMe لنظام Linux.',
    });
    serverGroup.position.set(-5.2, 0, -2.2);
    scene.add(serverGroup);

    const laptopGroup = buildLaptopAssembly(shadowTex, {
      id: 'laptop',
      title: 'اللابتوب AMR_QORASHI',
      subtitle: 'i3-1005G1 · 20 GB RAM · Podman Rootless (P:)',
      detail: 'طرفية التصميم والتطوير الميدانية مع سقف 6 GiB لحاويات Compose.',
    });
    laptopGroup.position.set(-4.8, 0, 3.6);
    laptopGroup.rotation.y = Math.PI / 5;
    scene.add(laptopGroup);

    const mobileGroup = buildMobileAssembly(shadowTex, {
      id: 'mobile',
      title: 'العقدة المحمولة Samsung A23',
      subtitle: 'بوابة @AmrAssistant_bot · 01_INBOX_RAW',
      detail: 'نقطة الإدخال السريع والفرامل البشرية (Approve/Reject) عن بُعد عبر NetBird.',
    });
    mobileGroup.position.set(4.5, 0, 4.2);
    mobileGroup.rotation.y = -Math.PI / 6;
    scene.add(mobileGroup);

    // Dynamic Agent Pods + Data Splines
    const dynamicPodsGroup = new THREE.Group();
    scene.add(dynamicPodsGroup);

    const clickableRoots: THREE.Object3D[] = [
      cloudCore,
      serverGroup,
      laptopGroup,
      mobileGroup,
    ];
    const splineCurves: THREE.CatmullRomCurve3[] = [];
    const packetMeshes: THREE.Mesh[] = [];

    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      metalness: 0.4,
      roughness: 0.35,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.25,
    });
    const packetGeo = new THREE.SphereGeometry(0.11, 10, 10);
    const packetMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });

    const buildSplineTo = (endX: number, endY: number, endZ: number) => {
      const midX = endX * 0.5;
      const midZ = endZ * 0.5;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.35, 0),
        new THREE.Vector3(midX, 0.55, midZ),
        new THREE.Vector3(endX, endY, endZ),
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.04, 8, false);
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      dynamicPodsGroup.add(tubeMesh);
      splineCurves.push(curve);

      const pkt = new THREE.Mesh(packetGeo, packetMat);
      pkt.userData = { curveIdx: splineCurves.length - 1, phase: Math.random() };
      dynamicPodsGroup.add(pkt);
      packetMeshes.push(pkt);
    };

    // Hardware splines
    buildSplineTo(-5.2, 0.6, -2.2);
    buildSplineTo(-4.8, 0.35, 3.6);
    buildSplineTo(4.5, 0.35, 4.2);

    // Agent pods arranged in orbital arc on right/back flank
    const currentAgents = agentsRef.current;
    const count = Math.max(1, currentAgents.length);
    currentAgents.forEach((ag, idx) => {
      const angle = -Math.PI * 0.45 + (idx / Math.max(1, count - 1 || 1)) * Math.PI * 0.95;
      const radius = 6.2;
      const px = Math.cos(angle) * radius;
      const pz = Math.sin(angle) * radius - 1.0;

      const pod = buildAgentPodAssembly(ag, shadowTex);
      pod.position.set(px, 0, pz);
      dynamicPodsGroup.add(pod);
      clickableRoots.push(pod);
      buildSplineTo(px, 0.55, pz);
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster for click inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore orbit drags

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableRoots, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData?.entity) {
          obj = obj.parent;
        }
        if (obj?.userData?.entity) {
          setInspected(obj.userData.entity as InspectedEntity);
          if (obj.userData.agent && onSelectAgentRef.current) {
            // Keep inspection visible; user can jump to edit via dock button if needed
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 680;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with software-WebGL pacing & zero-GC
    let frameId = 0;
    let currentExplode = 0;
    let lastWireframe = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function applyExplodeAndWireframe(dt: number, elapsed: number) {
      currentExplode = THREE.MathUtils.damp(
        currentExplode,
        explodeTargetRef.current,
        6,
        dt
      );

      if (lastWireframe !== wireframeRef.current) {
        lastWireframe = wireframeRef.current;
        scene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh && child !== floor) {
            const mat = (child as THREE.Mesh).material;
            if (Array.isArray(mat)) {
              mat.forEach((m) => {
                if ('wireframe' in m) {
                  (m as THREE.MeshStandardMaterial).wireframe = lastWireframe;
                }
              });
            } else if (mat && 'wireframe' in mat) {
              (mat as THREE.MeshStandardMaterial).wireframe = lastWireframe;
            }
          }
        });
      }

      // Update exploded sub-parts and subtle core spin
      clickableRoots.forEach((root) => {
        root.traverse((child) => {
          const offset = child.userData?.explodeOffset as number | undefined;
          if (typeof offset === 'number') {
            if (child.userData.restY === undefined) {
              child.userData.restY = child.position.y;
            }
            child.position.y = (child.userData.restY as number) + offset * currentExplode;
          }
          const spinSpeed = child.userData?.spinSpeed as number | undefined;
          if (typeof spinSpeed === 'number') {
            const axis = child.userData?.spinAxis || 'y';
            if (axis === 'x') child.rotation.x = elapsed * spinSpeed;
            else child.rotation.y = elapsed * spinSpeed;
          }
        });
      });

      // Move pooled packets along splines without allocating vectors
      for (let i = 0; i < packetMeshes.length; i++) {
        const pkt = packetMeshes[i];
        const curve = splineCurves[pkt.userData.curveIdx as number];
        if (curve) {
          const t = ((elapsed * 0.28 + (pkt.userData.phase as number)) % 1 + 1) % 1;
          curve.getPointAt(t, _scratchVec);
          pkt.position.copy(_scratchVec);
        }
      }

      // Smooth damped camera preset
      if (presetTriggerRef.current.active) {
        camera.position.lerp(_scratchVec.copy(presetTriggerRef.current.pos), 1 - Math.exp(-5 * dt));
        controls.target.lerp(presetTriggerRef.current.target, 1 - Math.exp(-5 * dt));
        if (camera.position.distanceTo(presetTriggerRef.current.pos) < 0.08) {
          presetTriggerRef.current.active = false;
        }
      }
    }

    let disposed = false;
    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      applyExplodeAndWireframe(dt, elapsed);
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      floorTex.dispose();
      shadowTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [agentsSignature]);

  const matchedAgent = agents.find((a) => a.id === inspected.id);

  return (
    <section
      aria-label="الاستوديو المعماري ثلاثي الأبعاد"
      className="relative w-full h-[calc(100vh-10rem)] min-h-[540px] overflow-hidden border border-[var(--ink-faint)] rounded-[2px] bg-[#111113]"
    >
      {/* Isolated WebGL Mount */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Minimal Top-Right Spec Badge (Static, Solid RGBA, No Pulsing Dots) */}
      <div className="pointer-events-none absolute top-4 right-4 px-4 py-2.5 bg-[#121214]/92 border border-amber-600/60 text-right max-w-sm">
        <div className="text-xs font-semibold text-[#fdfcf9]">
          الاستوديو المعماري الثلاثي الأبعاد · {agents.length} وكلاء نشطين
        </div>
        <div className="text-[11px] text-amber-200/80 mt-0.5">
          اسحب للتدوير · مرّر للتقريب · انقر على أي مجسم لمعاينته
        </div>
      </div>

      {/* Unified Collapsible Bottom Control Dock (Solid/RGBA, No backdrop-filter over WebGL) */}
      <div
        className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[min(940px,94%)] transition-transform duration-200"
        style={{
          transform: dockCollapsed
            ? 'translate(-50%, calc(100% - 34px))'
            : 'translate(-50%, 0)',
        }}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-1 text-xs font-medium bg-[#121214] text-[#fdfcf9] border border-b-0 border-zinc-700 hover:bg-zinc-900"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>إظهار لوحة التحكم</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>إخفاء لوحة التحكم</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-[#121214]/95 border border-zinc-700 p-3.5 space-y-3 text-[#fdfcf9] shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[#fdfcf9] truncate">
                {inspected.title}
              </div>
              <div className="text-[11px] text-zinc-300 truncate">
                {inspected.subtitle} — {inspected.detail}
              </div>
            </div>
            {matchedAgent && onSelectAgentForEdit && (
              <button
                type="button"
                onClick={() => onSelectAgentForEdit(matchedAgent)}
                className="px-3.5 py-1.5 text-xs font-semibold bg-[#b45309] hover:bg-[#92400e] text-white whitespace-nowrap shrink-0"
              >
                تعديل هذا الوكيل
              </button>
            )}
          </div>

          <div className="pt-2.5 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            {/* Camera Presets */}
            <div className="flex flex-wrap items-center gap-1 bg-zinc-900 border border-zinc-800 p-1">
              {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => applyCameraPreset(key)}
                  className={`px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    activePreset === key
                      ? 'bg-[#b45309] text-white'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {CAMERA_PRESETS[key].label}
                </button>
              ))}
            </div>

            {/* Exploded Architecture Slider & Wireframe Toggle */}
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-xs text-zinc-300">
                <Layers className="w-3.5 h-3.5 text-amber-500" />
                <span>تفكيك الطبقات</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={explodeFactor}
                  onChange={(e) => setExplodeFactor(Number(e.target.value))}
                  aria-label="تفكيك الطبقات المعمارية"
                  className="w-24 accent-amber-600"
                />
              </label>

              <button
                type="button"
                onClick={() => setWireframe((w) => !w)}
                className={`px-2.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap ${
                  wireframe
                    ? 'border-amber-500 bg-amber-600/20 text-amber-200'
                    : 'border-zinc-700 text-zinc-300 hover:text-white'
                }`}
              >
                {wireframe ? 'إظهار الأسطح الصلبة' : 'وضع الهيكل الهندسي'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setExplodeFactor(0);
                  applyCameraPreset('overview');
                }}
                aria-label="إعادة ضبط المشهد"
                className="p-1.5 border border-zinc-700 text-zinc-300 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
