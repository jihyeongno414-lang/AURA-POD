import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { RotateCw, Box, Layers, Move3d } from 'lucide-react';
import { COLOR_VARIANTS, ColorId } from '../types/product';

interface AuraPods3DViewerProps {
  colorId: ColorId;
  onChangeColor: (color: ColorId) => void;
}

type CameraPreset = 'iso' | 'front' | 'right' | 'back' | 'left';

const CAMERA_PRESETS: Record<CameraPreset, { label: string; pos: [number, number, number] }> = {
  iso: { label: '3/4 뷰', pos: [2.25, 1.45, 3.35] },
  front: { label: '정면 0°', pos: [0, 0.85, 4.15] },
  right: { label: '우측 90°', pos: [4.15, 0.75, 0] },
  back: { label: '후면 180°', pos: [0, 0.75, -4.15] },
  left: { label: '좌측 270°', pos: [-4.15, 0.75, 0] },
};

const COLOR_ORDER: ColorId[] = ['midnight', 'ceramic', 'titanium'];

// Pre-allocated math helpers (Zero GC in animation loop)
const _targetCamPos = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) {
      const v = Math.floor(112 + Math.random() * 42);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, canvas.width, 1);
    }
    for (let i = 0; i < 650; i++) {
      const y = Math.random() * canvas.height;
      const x = Math.random() * canvas.width;
      const w = 30 + Math.random() * 140;
      const alpha = 0.08 + Math.random() * 0.12;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(x, y, w, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createAnodizedGrainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const imgData = ctx.createImageData(256, 256);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const grain = 118 + Math.floor(Math.random() * 24);
      imgData.data[i] = grain;
      imgData.data[i + 1] = grain;
      imgData.data[i + 2] = grain;
      imgData.data[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function createAcousticMeshTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(0, 0, 128, 256);
    ctx.fillStyle = '#050507';
    for (let y = 8; y < 256; y += 11) {
      const offset = (y / 11) % 2 === 0 ? 0 : 5.5;
      for (let x = 8; x < 128; x += 11) {
        ctx.beginPath();
        ctx.arc(x + offset, y, 2.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createLogoTexture(textColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '600 46px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillText('A U R A', canvas.width / 2, canvas.height / 2 + 2);
    ctx.fillStyle = textColor;
    ctx.fillText('A U R A', canvas.width / 2, canvas.height / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createStemLabelTexture(sideLabel: 'L' | 'R', textColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height * 0.45);
    ctx.rotate(-Math.PI / 2);
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textColor;
    ctx.fillText('A U R A', 0, 0);
    ctx.restore();

    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = textColor;
    ctx.fillText(sideLabel, canvas.width / 2, canvas.height * 0.85);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.4)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedRectShape(width: number, depth: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw - 0.01, hd - 0.01);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.absarc(hw - r, -hd + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(hw, hd - r);
  shape.absarc(hw - r, hd - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-hw + r, hd);
  shape.absarc(-hw + r, hd - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-hw, -hd + r);
  shape.absarc(-hw + r, -hd + r, r, Math.PI, (Math.PI * 3) / 2, false);
  return shape;
}

function createRoundedRectClockwisePath(width: number, depth: number, radius: number): THREE.Path {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw - 0.01, hd - 0.01);
  const p = new THREE.Path();
  p.moveTo(-hw + r, hd);
  p.lineTo(hw - r, hd);
  p.absarc(hw - r, hd - r, r, Math.PI / 2, 0, true);
  p.lineTo(hw, -hd + r);
  p.absarc(hw - r, -hd + r, r, 0, -Math.PI / 2, true);
  p.lineTo(-hw + r, -hd);
  p.absarc(-hw + r, -hd + r, r, -Math.PI / 2, -Math.PI, true);
  p.lineTo(-hw, hd - r);
  p.absarc(-hw + r, hd - r, r, Math.PI, Math.PI / 2, true);
  return p;
}

function createEarbudWellPath(
  cx: number,
  cy: number,
  side: -1 | 1,
  rx = 0.24,
  ry = 0.22,
  lobeBoost = 0.1
): THREE.Path {
  const path = new THREE.Path();
  const segments = 44;
  for (let i = 0; i <= segments; i++) {
    const theta = -(i / segments) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const inwardFactor = Math.max(0, -cosT * side);
    const extraX = lobeBoost * Math.pow(inwardFactor, 1.35);
    const px = cx + (rx + extraX) * cosT;
    const py = cy + ry * sinT;
    if (i === 0) {
      path.moveTo(px, py);
    } else {
      path.lineTo(px, py);
    }
  }
  return path;
}

export function AuraPods3DViewer({ colorId, onChangeColor }: AuraPods3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [activePreset, setActivePreset] = useState<CameraPreset>('iso');
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  const isOpenRef = useRef<boolean>(isOpen);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const cameraPresetTargetRef = useRef<THREE.Vector3 | null>(null);
  const updateMaterialsRef = useRef<((nextColor: ColorId) => void) | null>(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    if (updateMaterialsRef.current) {
      updateMaterialsRef.current(colorId);
    }
  }, [colorId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0c);
    scene.fog = new THREE.FogExp2(0x0a0a0c, 0.042);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(...CAMERA_PRESETS.iso.pos);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio Reflection Map (critical for brushed titanium silver & glossy obsidian reflections)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced Studio 3-Point + Softbox Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x121216, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
    keyLight.position.set(3.2, 5.2, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -2.6;
    keyLight.shadow.camera.right = 2.6;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -2.6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.65);
    rimLight.position.set(-4.2, 3.2, -3.5);
    scene.add(rimLight);

    const backFill = new THREE.DirectionalLight(0xf4f4f5, 1.0);
    backFill.position.set(0, 2.0, -4.5);
    scene.add(backFill);

    if (!isSoftwareGl) {
      const topSoftbox = new THREE.RectAreaLight(0xffffff, 3.4, 4.2, 2.0);
      topSoftbox.position.set(0, 4.4, 1.4);
      topSoftbox.lookAt(0, 0.6, 0);
      scene.add(topSoftbox);

      const frontSoftbox = new THREE.RectAreaLight(0xe0f2fe, 1.5, 3.4, 1.4);
      frontSoftbox.position.set(-2.5, 1.6, 3.5);
      frontSoftbox.lookAt(0, 0.7, 0);
      scene.add(frontSoftbox);
    }

    // OrbitControls for full 360° mouse drag + touch + wheel zoom
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 2.4;
    controls.maxDistance = 6.8;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI - 0.14;
    controls.target.set(0, 0.78, 0);
    controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
    controls.autoRotateSpeed = 1.4;

    controls.addEventListener('start', () => {
      cameraPresetTargetRef.current = null;
    });

    // Procedural PBR Textures
    const brushedTex = createBrushedMetalTexture();
    brushedTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const grainTex = createAnodizedGrainTexture();
    const meshTex = createAcousticMeshTexture();

    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x15161a,
      roughness: 0.36,
      metalness: 0.22,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
      bumpMap: grainTex,
      bumpScale: 0.0018,
      envMapIntensity: 1.25,
    });

    const innerCavityMat = new THREE.MeshStandardMaterial({
      color: 0x17181d,
      roughness: 0.42,
      metalness: 0.24,
      envMapIntensity: 1.15,
    });

    const titaniumBandMat = new THREE.MeshPhysicalMaterial({
      color: 0xc2c6cf,
      roughness: 0.2,
      metalness: 0.95,
      roughnessMap: brushedTex,
      anisotropy: 0.88,
      anisotropyRotation: 0,
      envMapIntensity: 1.4,
    });

    const cyanLedMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 3.1,
      roughness: 0.12,
      metalness: 0.05,
    });

    const goldPinMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.18,
      metalness: 0.96,
    });

    const darkPortMat = new THREE.MeshStandardMaterial({
      color: 0x050507,
      roughness: 0.72,
      metalness: 0.25,
    });

    const earTipMat = new THREE.MeshPhysicalMaterial({
      color: 0x272930,
      roughness: 0.48,
      metalness: 0.04,
      clearcoat: 0.15,
      clearcoatRoughness: 0.5,
    });

    const cyanTipCollarMat = new THREE.MeshStandardMaterial({
      color: 0x0891b2,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.55,
      roughness: 0.35,
      metalness: 0.15,
    });

    const acousticMeshMat = new THREE.MeshStandardMaterial({
      map: meshTex,
      color: 0x52525b,
      roughness: 0.48,
      metalness: 0.72,
    });

    let logoTex = createLogoTexture('#d4d4d8');
    logoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const logoMat = new THREE.MeshStandardMaterial({
      map: logoTex,
      transparent: true,
      roughness: 0.22,
      metalness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    let leftLabelTex = createStemLabelTexture('L', '#27272a');
    let rightLabelTex = createStemLabelTexture('R', '#27272a');
    leftLabelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    rightLabelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const leftStemLabelMat = new THREE.MeshBasicMaterial({
      map: leftLabelTex,
      transparent: true,
      opacity: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const rightStemLabelMat = new THREE.MeshBasicMaterial({
      map: rightLabelTex,
      transparent: true,
      opacity: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const disposables: { dispose: () => void }[] = [
      brushedTex,
      grainTex,
      meshTex,
      shellMat,
      innerCavityMat,
      titaniumBandMat,
      cyanLedMat,
      goldPinMat,
      darkPortMat,
      earTipMat,
      cyanTipCollarMat,
      acousticMeshMat,
      logoMat,
      leftStemLabelMat,
      rightStemLabelMat,
    ];
    const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };

    const productRoot = new THREE.Group();
    scene.add(productRoot);

    // Glossy Dark Studio Stage Floor & Soft Contact Shadow
    const floorGeo = registerGeo(new THREE.CircleGeometry(4.2, 64));
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b0b0e,
      roughness: 0.22,
      metalness: 0.15,
      envMapIntensity: 0.55,
    });
    const studioFloor = new THREE.Mesh(floorGeo, floorMat);
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.position.y = -0.015;
    studioFloor.receiveShadow = true;
    scene.add(studioFloor);
    disposables.push(floorMat);

    const shadowTex = createContactShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    });
    const shadowGeo = registerGeo(new THREE.PlaneGeometry(3.1, 2.2));
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.005;
    scene.add(shadowPlane);
    disposables.push(shadowTex, shadowMat);

    // --- 1. CHARGING CASE LOWER BODY (Sleek Rounded-Pill Silhouette Matching Studio Photos) ---
    const caseWidth = 1.72;
    const caseDepth = 0.86;
    const cornerRadius = 0.29;
    const bodyShape = createRoundedRectShape(caseWidth - 0.16, caseDepth - 0.16, cornerRadius - 0.06);
    const cavityCwPath = createRoundedRectClockwisePath(
      caseWidth - 0.16,
      caseDepth - 0.16,
      cornerRadius - 0.06
    );

    // Lower solid rounded pebble base (y = 0.00 to 0.54)
    const lowerBaseGeo = registerGeo(
      new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.34,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.08,
        bevelSegments: 10,
        curveSegments: 32,
      })
    );
    lowerBaseGeo.rotateX(-Math.PI / 2);
    const lowerBaseMesh = new THREE.Mesh(lowerBaseGeo, shellMat);
    lowerBaseMesh.position.y = 0.1;
    lowerBaseMesh.castShadow = true;
    lowerBaseMesh.receiveShadow = true;
    productRoot.add(lowerBaseMesh);

    // Upper hollow perimeter wall (y = 0.44 to 0.76)
    const lowerWallShape = createRoundedRectShape(caseWidth, caseDepth, cornerRadius);
    lowerWallShape.holes.push(cavityCwPath);
    const lowerWallGeo = registerGeo(
      new THREE.ExtrudeGeometry(lowerWallShape, {
        depth: 0.32,
        bevelEnabled: false,
        curveSegments: 32,
      })
    );
    lowerWallGeo.rotateX(-Math.PI / 2);
    const lowerWallMesh = new THREE.Mesh(lowerWallGeo, shellMat);
    lowerWallMesh.position.y = 0.44;
    lowerWallMesh.castShadow = true;
    lowerWallMesh.receiveShadow = true;
    productRoot.add(lowerWallMesh);

    // Deep dark cavity floor below earbud insertion holes
    const cavityFloorShape = createRoundedRectShape(
      caseWidth - 0.14,
      caseDepth - 0.14,
      cornerRadius - 0.05
    );
    const cavityFloorGeo = registerGeo(
      new THREE.ExtrudeGeometry(cavityFloorShape, {
        depth: 0.03,
        bevelEnabled: false,
        curveSegments: 28,
      })
    );
    cavityFloorGeo.rotateX(-Math.PI / 2);
    const cavityFloorMesh = new THREE.Mesh(cavityFloorGeo, darkPortMat);
    cavityFloorMesh.position.y = 0.54;
    productRoot.add(cavityFloorMesh);

    // Sculpted Cradle Deck with REAL Left & Right Earbud Insertion Holes (y = 0.57 to 0.805)
    const deckShape = createRoundedRectShape(
      caseWidth - 0.14,
      caseDepth - 0.14,
      cornerRadius - 0.05
    );
    deckShape.holes.push(createEarbudWellPath(-0.38, -0.01, -1, 0.23, 0.21, 0.1));
    deckShape.holes.push(createEarbudWellPath(0.38, -0.01, 1, 0.23, 0.21, 0.1));
    const deckGeo = registerGeo(
      new THREE.ExtrudeGeometry(deckShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.008,
        bevelSegments: 2,
        curveSegments: 32,
      })
    );
    deckGeo.rotateX(-Math.PI / 2);
    const cavityMesh = new THREE.Mesh(deckGeo, innerCavityMat);
    cavityMesh.position.y = 0.57;
    cavityMesh.receiveShadow = true;
    productRoot.add(cavityMesh);

    // Deep Stem Tunnel Wells & Twin Gold Charging Pogo Pins inside each pocket
    const wellTubeGeo = registerGeo(new THREE.CylinderGeometry(0.115, 0.09, 0.2, 28, 1, true));
    const wellRimGeo = registerGeo(new THREE.TorusGeometry(0.118, 0.008, 10, 32));
    const pinGeo = registerGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.055, 12));
    ([-1, 1] as const).forEach((side) => {
      const xPos = side * 0.38;

      const wellTube = new THREE.Mesh(wellTubeGeo, darkPortMat);
      wellTube.position.set(xPos, 0.66, 0.01);
      productRoot.add(wellTube);

      const wellRim = new THREE.Mesh(wellRimGeo, titaniumBandMat);
      wellRim.rotation.x = Math.PI / 2;
      wellRim.position.set(xPos, 0.67, 0.01);
      productRoot.add(wellRim);

      [-0.032, 0.032].forEach((pinOffset) => {
        const pin = new THREE.Mesh(pinGeo, goldPinMat);
        pin.position.set(xPos + pinOffset, 0.59, 0.01);
        productRoot.add(pin);
      });
    });

    // --- 2. PROMINENT BRUSHED TITANIUM SILVER CENTER BAND (Hollow Perimeter Frame) ---
    const bandShape = createRoundedRectShape(caseWidth - 0.03, caseDepth - 0.03, cornerRadius - 0.01);
    bandShape.holes.push(cavityCwPath);
    const bandGeo = registerGeo(
      new THREE.ExtrudeGeometry(bandShape, {
        depth: 0.062,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.015,
        bevelSegments: 3,
        curveSegments: 32,
      })
    );
    bandGeo.rotateX(-Math.PI / 2);
    const titaniumBandMesh = new THREE.Mesh(bandGeo, titaniumBandMat);
    titaniumBandMesh.position.y = 0.755;
    titaniumBandMesh.castShadow = true;
    productRoot.add(titaniumBandMesh);

    // Subtle Front Thumb-Lift Notch on Top Lip
    const notchGeo = registerGeo(new THREE.BoxGeometry(0.24, 0.028, 0.05));
    const notchMesh = new THREE.Mesh(notchGeo, darkPortMat);
    notchMesh.position.set(0, 0.795, caseDepth / 2 - 0.01);
    productRoot.add(notchMesh);

    // --- 3. FRONT CYAN LED RING & EMBOSSED 'AURA' LOGO ---
    const frontZ = caseDepth / 2 + 0.005;
    const ledRingGeo = registerGeo(new THREE.TorusGeometry(0.058, 0.012, 16, 44));
    const ledRingMesh = new THREE.Mesh(ledRingGeo, cyanLedMat);
    ledRingMesh.position.set(0, 0.56, frontZ);
    productRoot.add(ledRingMesh);

    const ledGlow = new THREE.PointLight(0x22d3ee, 0.65, 1.0);
    ledGlow.position.set(0, 0.56, frontZ + 0.08);
    productRoot.add(ledGlow);

    const logoGeo = registerGeo(new THREE.PlaneGeometry(0.62, 0.155));
    const logoMesh = new THREE.Mesh(logoGeo, logoMat);
    logoMesh.position.set(0, 0.34, frontZ + 0.003);
    productRoot.add(logoMesh);

    // --- 4. REAR PRECISION HINGE, PAIRING BUTTON & BOTTOM USB-C PORT ---
    const rearZ = -caseDepth / 2 - 0.004;
    const hingeGeo = registerGeo(new THREE.CylinderGeometry(0.044, 0.044, 0.62, 24));
    hingeGeo.rotateZ(Math.PI / 2);
    const hingeMesh = new THREE.Mesh(hingeGeo, titaniumBandMat);
    hingeMesh.position.set(0, 0.815, rearZ);
    productRoot.add(hingeMesh);

    const pairRingGeo = registerGeo(new THREE.TorusGeometry(0.068, 0.009, 12, 32));
    const pairRingMesh = new THREE.Mesh(pairRingGeo, titaniumBandMat);
    pairRingMesh.position.set(0, 0.42, rearZ - 0.004);
    pairRingMesh.rotation.y = Math.PI;
    productRoot.add(pairRingMesh);

    const pairBtnGeo = registerGeo(new THREE.CylinderGeometry(0.056, 0.056, 0.014, 24));
    pairBtnGeo.rotateX(Math.PI / 2);
    const pairBtnMesh = new THREE.Mesh(pairBtnGeo, shellMat);
    pairBtnMesh.position.set(0, 0.42, rearZ);
    productRoot.add(pairBtnMesh);

    // Bottom USB-C Charging Port
    const usbcRimShape = createRoundedRectShape(0.24, 0.085, 0.04);
    const usbcRimGeo = registerGeo(
      new THREE.ExtrudeGeometry(usbcRimShape, {
        depth: 0.016,
        bevelEnabled: false,
        curveSegments: 16,
      })
    );
    usbcRimGeo.rotateX(Math.PI / 2);
    const usbcRimMesh = new THREE.Mesh(usbcRimGeo, titaniumBandMat);
    usbcRimMesh.position.set(0, 0.004, 0);
    productRoot.add(usbcRimMesh);

    const usbcHoleShape = createRoundedRectShape(0.19, 0.052, 0.025);
    const usbcHoleGeo = registerGeo(
      new THREE.ExtrudeGeometry(usbcHoleShape, {
        depth: 0.02,
        bevelEnabled: false,
        curveSegments: 16,
      })
    );
    usbcHoleGeo.rotateX(Math.PI / 2);
    const usbcHoleMesh = new THREE.Mesh(usbcHoleGeo, darkPortMat);
    usbcHoleMesh.position.set(0, 0.002, 0);
    productRoot.add(usbcHoleMesh);

    // --- 5. ARTICULATED TOP LID WITH BRUSHED TITANIUM FRAME & INTERIOR GROOVES ---
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.825, rearZ + 0.02);
    productRoot.add(lidPivot);

    const lidOffsetZ = -rearZ - 0.02;

    // Upper rounded cap of the lid
    const lidTopGeo = registerGeo(
      new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.085,
        bevelSize: 0.08,
        bevelSegments: 10,
        curveSegments: 32,
      })
    );
    lidTopGeo.rotateX(-Math.PI / 2);
    const lidTopMesh = new THREE.Mesh(lidTopGeo, shellMat);
    lidTopMesh.position.set(0, 0.255, lidOffsetZ);
    lidTopMesh.castShadow = true;
    lidTopMesh.receiveShadow = true;
    lidPivot.add(lidTopMesh);

    // Hollow perimeter skirt wall of the lid
    const lidSkirtShape = createRoundedRectShape(caseWidth, caseDepth, cornerRadius);
    lidSkirtShape.holes.push(cavityCwPath);
    const lidSkirtGeo = registerGeo(
      new THREE.ExtrudeGeometry(lidSkirtShape, {
        depth: 0.26,
        bevelEnabled: false,
        curveSegments: 32,
      })
    );
    lidSkirtGeo.rotateX(-Math.PI / 2);
    const lidSkirtMesh = new THREE.Mesh(lidSkirtGeo, shellMat);
    lidSkirtMesh.position.set(0, 0.0, lidOffsetZ);
    lidSkirtMesh.castShadow = true;
    lidPivot.add(lidSkirtMesh);

    // Prominent Brushed Titanium Silver Inner Rim Framing the Lid (matches studio photos!)
    const lidRimShape = createRoundedRectShape(caseWidth - 0.02, caseDepth - 0.02, cornerRadius - 0.005);
    lidRimShape.holes.push(cavityCwPath);
    const lidRimGeo = registerGeo(
      new THREE.ExtrudeGeometry(lidRimShape, {
        depth: 0.022,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 2,
        curveSegments: 32,
      })
    );
    lidRimGeo.rotateX(-Math.PI / 2);
    const lidRimMesh = new THREE.Mesh(lidRimGeo, titaniumBandMat);
    lidRimMesh.position.set(0, -0.008, lidOffsetZ);
    lidPivot.add(lidRimMesh);

    // Deep ceiling backing inside the lid grooves
    const lidCeilingShape = createRoundedRectShape(
      caseWidth - 0.14,
      caseDepth - 0.14,
      cornerRadius - 0.05
    );
    const lidCeilingGeo = registerGeo(
      new THREE.ExtrudeGeometry(lidCeilingShape, {
        depth: 0.04,
        bevelEnabled: false,
        curveSegments: 24,
      })
    );
    lidCeilingGeo.rotateX(-Math.PI / 2);
    const lidCeilingMesh = new THREE.Mesh(lidCeilingGeo, darkPortMat);
    lidCeilingMesh.position.set(0, 0.165, lidOffsetZ);
    lidPivot.add(lidCeilingMesh);

    // Interior Lid Liner Plate with Two Sculpted Recessed Earbud Grooves
    const lidGrooveShape = createRoundedRectShape(
      caseWidth - 0.14,
      caseDepth - 0.14,
      cornerRadius - 0.05
    );
    lidGrooveShape.holes.push(createEarbudWellPath(-0.38, -0.01, -1, 0.22, 0.2, 0.09));
    lidGrooveShape.holes.push(createEarbudWellPath(0.38, -0.01, 1, 0.22, 0.2, 0.09));
    const lidLinerGeo = registerGeo(
      new THREE.ExtrudeGeometry(lidGrooveShape, {
        depth: 0.155,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.006,
        bevelSegments: 2,
        curveSegments: 32,
      })
    );
    lidLinerGeo.rotateX(-Math.PI / 2);
    const lidLinerMesh = new THREE.Mesh(lidLinerGeo, innerCavityMat);
    lidLinerMesh.position.set(0, 0.01, lidOffsetZ);
    lidLinerMesh.receiveShadow = true;
    lidPivot.add(lidLinerMesh);

    // --- 6. STUDIO-GRADE WIRELESS EARBUDS (Matching Studio Photos: Silver Stem + Acoustic Mesh + Cyan Ring + Cyan Collar Tip) ---
    const buildEarbud = (side: -1 | 1): THREE.Group => {
      const bud = new THREE.Group();

      // Sculpted Matte Acoustic Housing Head (angled slightly outward as in studio_midnight_set)
      const headGeo = registerGeo(new THREE.SphereGeometry(0.185, 32, 24));
      headGeo.scale(1.14, 0.96, 1.02);
      const headMesh = new THREE.Mesh(headGeo, shellMat);
      headMesh.position.set(side * 0.06, 0.04, 0.0);
      headMesh.castShadow = true;
      bud.add(headMesh);

      // Tiny Top Mic Pinhole
      const pinholeGeo = registerGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12));
      const pinholeMesh = new THREE.Mesh(pinholeGeo, darkPortMat);
      pinholeMesh.position.set(side * 0.05, 0.215, 0.02);
      bud.add(pinholeMesh);

      // Sleek Sculpted Stem Body
      const stemGeo = registerGeo(new THREE.CapsuleGeometry(0.068, 0.36, 14, 24));
      const stemMesh = new THREE.Mesh(stemGeo, shellMat);
      stemMesh.position.set(0, -0.22, 0.02);
      stemMesh.castShadow = true;
      bud.add(stemMesh);

      // Brushed Titanium Silver Faceplate Strip on Front/Outer Stem
      const plateShape = createRoundedRectShape(0.088, 0.42, 0.042);
      const plateGeo = registerGeo(
        new THREE.ExtrudeGeometry(plateShape, {
          depth: 0.018,
          bevelEnabled: true,
          bevelThickness: 0.006,
          bevelSize: 0.006,
          bevelSegments: 2,
          curveSegments: 18,
        })
      );
      const plateMesh = new THREE.Mesh(plateGeo, titaniumBandMat);
      plateMesh.position.set(0, -0.21, 0.072);
      bud.add(plateMesh);

      // Laser-Perforated Dark Oval Acoustic Mesh Grille on Upper Stem Faceplate
      const meshShape = createRoundedRectShape(0.056, 0.14, 0.027);
      const meshGeo = registerGeo(
        new THREE.ExtrudeGeometry(meshShape, {
          depth: 0.008,
          bevelEnabled: false,
          curveSegments: 16,
        })
      );
      const meshGrille = new THREE.Mesh(meshGeo, acousticMeshMat);
      meshGrille.position.set(0, -0.1, 0.091);
      bud.add(meshGrille);

      // Glowing Cyan LED Accent Ring right below the Acoustic Mesh (studio_earbuds_macro style)
      const budLedGeo = registerGeo(new THREE.TorusGeometry(0.026, 0.0055, 12, 32));
      const budLedMesh = new THREE.Mesh(budLedGeo, cyanLedMat);
      budLedMesh.position.set(0, -0.205, 0.097);
      bud.add(budLedMesh);

      // Vertical 'AURA' + L/R Label on Lower Brushed Silver Stem
      const stemLabelGeo = registerGeo(new THREE.PlaneGeometry(0.065, 0.16));
      const stemLabelMesh = new THREE.Mesh(
        stemLabelGeo,
        side === -1 ? leftStemLabelMat : rightStemLabelMat
      );
      stemLabelMesh.position.set(0, -0.325, 0.098);
      bud.add(stemLabelMesh);

      // Acoustic Nozzle pointing outward/downward like studio_midnight_set
      const nozzleGeo = registerGeo(new THREE.CylinderGeometry(0.064, 0.072, 0.12, 20));
      nozzleGeo.rotateZ(-side * (Math.PI / 2.4));
      const nozzleMesh = new THREE.Mesh(nozzleGeo, innerCavityMat);
      nozzleMesh.position.set(side * 0.21, 0.0, 0.01);
      bud.add(nozzleMesh);

      // Cyan Acoustic Inner-Ring Collar at Ear-Tip Base (signature studio_midnight_set detail!)
      const tipCollarGeo = registerGeo(new THREE.TorusGeometry(0.088, 0.012, 12, 28));
      tipCollarGeo.rotateY(Math.PI / 2);
      tipCollarGeo.rotateZ(-side * 0.25);
      const tipCollarMesh = new THREE.Mesh(tipCollarGeo, cyanTipCollarMat);
      tipCollarMesh.position.set(side * 0.23, -0.01, 0.01);
      bud.add(tipCollarMesh);

      // Soft Silicone Ear Tip Bell Curve
      const tipPoints = [
        new THREE.Vector2(0.052, 0),
        new THREE.Vector2(0.122, 0.02),
        new THREE.Vector2(0.128, 0.068),
        new THREE.Vector2(0.095, 0.118),
        new THREE.Vector2(0.054, 0.138),
      ];
      const tipGeo = registerGeo(new THREE.LatheGeometry(tipPoints, 28));
      tipGeo.rotateZ(-side * (Math.PI / 2.4));
      const tipMesh = new THREE.Mesh(tipGeo, earTipMat);
      tipMesh.position.set(side * 0.23, -0.01, 0.01);
      bud.add(tipMesh);

      return bud;
    };

    const leftBud = buildEarbud(-1);
    const rightBud = buildEarbud(1);

    // Symmetrical hovering pose matching studio_midnight_set
    leftBud.position.set(-0.34, 1.32, 0.04);
    leftBud.rotation.set(0.08, 0.16, 0.04);
    rightBud.position.set(0.34, 1.24, 0.06);
    rightBud.rotation.set(0.08, -0.16, -0.04);

    productRoot.add(leftBud);
    productRoot.add(rightBud);

    // Dynamic material switcher for Midnight Black / Ceramic White / Titanium Silver
    updateMaterialsRef.current = (nextColor: ColorId) => {
      if (nextColor === 'midnight') {
        shellMat.color.setHex(0x15161a);
        shellMat.roughness = 0.36;
        shellMat.metalness = 0.22;
        shellMat.clearcoat = 0.28;
        shellMat.bumpScale = 0.0018;
        innerCavityMat.color.setHex(0x17181d);
        titaniumBandMat.color.setHex(0xc2c6cf);
        titaniumBandMat.roughness = 0.2;
        earTipMat.color.setHex(0x272930);
        logoTex.dispose();
        logoTex = createLogoTexture('#d4d4d8');
        leftLabelTex.dispose();
        rightLabelTex.dispose();
        leftLabelTex = createStemLabelTexture('L', '#27272a');
        rightLabelTex = createStemLabelTexture('R', '#27272a');
      } else if (nextColor === 'ceramic') {
        shellMat.color.setHex(0xf4f5f7);
        shellMat.roughness = 0.12;
        shellMat.metalness = 0.05;
        shellMat.clearcoat = 0.92;
        shellMat.bumpScale = 0.0;
        innerCavityMat.color.setHex(0xd8dae0);
        titaniumBandMat.color.setHex(0xd4d6dc);
        titaniumBandMat.roughness = 0.16;
        earTipMat.color.setHex(0xe5e7eb);
        logoTex.dispose();
        logoTex = createLogoTexture('#52525b');
        leftLabelTex.dispose();
        rightLabelTex.dispose();
        leftLabelTex = createStemLabelTexture('L', '#52525b');
        rightLabelTex = createStemLabelTexture('R', '#52525b');
      } else {
        shellMat.color.setHex(0x969aa3);
        shellMat.roughness = 0.24;
        shellMat.metalness = 0.82;
        shellMat.clearcoat = 0.35;
        shellMat.bumpScale = 0.0022;
        innerCavityMat.color.setHex(0x2a2c32);
        titaniumBandMat.color.setHex(0xe4e4e7);
        titaniumBandMat.roughness = 0.16;
        earTipMat.color.setHex(0x3f3f46);
        logoTex.dispose();
        logoTex = createLogoTexture('#27272a');
        leftLabelTex.dispose();
        rightLabelTex.dispose();
        leftLabelTex = createStemLabelTexture('L', '#18181b');
        rightLabelTex = createStemLabelTexture('R', '#18181b');
      }
      logoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      leftLabelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      rightLabelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      logoMat.map = logoTex;
      logoMat.needsUpdate = true;
      leftStemLabelMat.map = leftLabelTex;
      leftStemLabelMat.needsUpdate = true;
      rightStemLabelMat.map = rightLabelTex;
      rightStemLabelMat.needsUpdate = true;
    };

    updateMaterialsRef.current(colorId);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const nextW = container.clientWidth || 640;
      const nextH = container.clientHeight || 480;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lidAngle = isOpenRef.current ? -1.74 : 0;
    let budHover = isOpenRef.current ? 1 : 0;
    let elapsed = 0;
    let lastNow = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick(now: number) {
      if (disposed) return;
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      elapsed += dt;

      const targetLid = isOpenRef.current ? -1.74 : 0;
      const targetHover = isOpenRef.current ? 1 : 0;
      lidAngle = THREE.MathUtils.damp(lidAngle, targetLid, 7.5, dt);
      budHover = THREE.MathUtils.damp(budHover, targetHover, 6.0, dt);

      lidPivot.rotation.x = lidAngle;

      const floatBob = isOpenRef.current ? Math.sin(elapsed * 2.1) * 0.025 * budHover : 0;
      leftBud.position.y = 0.85 + budHover * 0.56 + floatBob;
      rightBud.position.y = 0.85 + budHover * 0.48 - floatBob * 0.6;
      const budScale = 0.85 + budHover * 0.15;
      leftBud.scale.setScalar(budScale);
      rightBud.scale.setScalar(budScale);
      leftBud.visible = budHover > 0.04;
      rightBud.visible = budHover > 0.04;

      cyanLedMat.emissiveIntensity = 2.8 + Math.sin(elapsed * 2.5) * 0.55;

      if (cameraPresetTargetRef.current) {
        camera.position.lerp(cameraPresetTargetRef.current, 1 - Math.exp(-7 * dt));
        if (camera.position.distanceTo(cameraPresetTargetRef.current) < 0.02) {
          camera.position.copy(cameraPresetTargetRef.current);
          cameraPresetTargetRef.current = null;
        }
      }

      controls.autoRotate = !isSoftwareGl && autoRotateRef.current && !cameraPresetTargetRef.current;
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      logoTex.dispose();
      leftLabelTex.dispose();
      rightLabelTex.dispose();
      envRT.dispose();
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleSelectPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    _targetCamPos.set(...CAMERA_PRESETS[preset].pos);
    cameraPresetTargetRef.current = _targetCamPos.clone();
  };

  const handleCycleColor = () => {
    const idx = COLOR_ORDER.indexOf(colorId);
    const nextColor = COLOR_ORDER[(idx + 1) % COLOR_ORDER.length];
    onChangeColor(nextColor);
  };

  const activeVariant = COLOR_VARIANTS[colorId];

  return (
    <div className="relative flex h-[430px] w-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0A0A0C] sm:h-[500px] lg:h-[540px]">
      {/* Top Minimal Spec Header Inside Viewport */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
        <div className="text-xs text-zinc-400">
          <span className="font-semibold text-white">AURA Pods Pro</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{activeVariant.nameKo}</span>
        </div>

        {/* Turnaround Angle Quick Camera Presets */}
        <div className="pointer-events-auto hidden sm:flex items-center gap-1 rounded-xl border border-white/10 bg-[#121216]/90 p-1">
          {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectPreset(key)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                activePreset === key
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Isolated Three.js WebGL Mount Container */}
      {webglUnavailable ? (
        <div className="flex h-full w-full items-center justify-center p-6 text-center">
          <p className="text-sm text-zinc-400">
            이 브라우저 환경에서는 3D WebGL 뷰어를 사용할 수 없습니다. 아래 컬러 뷰어에서 제품 이미지를 확인해 주세요.
          </p>
        </div>
      ) : (
        <div
          ref={mountRef}
          className="h-full w-full cursor-grab active:cursor-grabbing touch-none"
          aria-label="AURA Pods Pro 360도 3D 인터랙티브 제품 뷰어"
        />
      )}

      {/* Unified Bottom Control Dock */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex flex-col items-center gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/12 bg-[#121216]/95 px-3 py-2 shadow-xl">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-pressed={isOpen}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              isOpen
                ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                : 'border border-white/15 bg-[#1C1C22] text-zinc-200 hover:bg-white/10'
            }`}
          >
            <Box className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isOpen ? '케이스 닫기' : '케이스 열기'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            aria-pressed={autoRotate}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              autoRotate
                ? 'border-[#22D3EE]/50 bg-[#22D3EE]/15 text-[#67E8F9]'
                : 'border-white/15 bg-[#1C1C22] text-zinc-300 hover:text-white'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>자동 회전 {autoRotate ? 'ON' : 'OFF'}</span>
          </button>

          <div className="flex items-center gap-1.5 border-l border-white/10 pl-2">
            <button
              type="button"
              onClick={handleCycleColor}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#1C1C22] px-3 py-1.5 text-xs font-semibold text-zinc-100 whitespace-nowrap transition-colors hover:bg-white/10"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>컬러 변경</span>
            </button>

            <div className="flex items-center gap-1">
              {COLOR_ORDER.map((cId) => {
                const variant = COLOR_VARIANTS[cId];
                const selected = colorId === cId;
                return (
                  <button
                    key={cId}
                    type="button"
                    onClick={() => onChangeColor(cId)}
                    title={variant.nameKo}
                    aria-label={`${variant.nameKo} 컬러 선택`}
                    className={`h-6 w-6 rounded-full border transition-transform ${
                      selected
                        ? 'scale-110 border-[#22D3EE] ring-2 ring-[#22D3EE]/40'
                        : 'border-white/25 hover:scale-105'
                    }`}
                    style={{ backgroundColor: variant.swatchHex }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="inline-flex max-w-full items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-[#0A0A0C]/90 px-3 py-1 text-center text-[11px] leading-snug font-medium text-zinc-300">
          <Move3d className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" aria-hidden="true" />
          <span>드래그하여 360° 회전 · 스크롤 확대/축소</span>
        </div>
      </div>
    </div>
  );
}
