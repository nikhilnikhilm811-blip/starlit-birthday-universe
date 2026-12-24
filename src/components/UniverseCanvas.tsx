import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  applyStudioEnvironment,
  createGlowTexture,
  detectSoftwareGl,
  disposeObjectTree,
  scheduleAfterDraw,
} from '../utils/threeHelpers';

export type UniverseMood = 'welcome' | 'card' | 'cake' | 'gate' | 'universe' | 'finale';

interface UniverseCanvasProps {
  mood: UniverseMood;
  reducedMotion: boolean;
}

// Reusable module-scope math objects (zero GC in render loop)
const _tempVec = new THREE.Vector3();

function createBalloonGroup(colorHex: number, roughness: number): THREE.Group {
  const group = new THREE.Group();

  // Teardrop balloon body via LatheGeometry
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const angle = t * Math.PI;
    const radius = Math.sin(angle) * (0.48 + 0.12 * Math.sin(angle * 0.9));
    const y = -Math.cos(angle) * 0.64 + (t < 0.2 ? -0.14 * (1 - t * 5) : 0);
    pts.push(new THREE.Vector2(Math.max(0.01, radius), y));
  }
  const bodyGeo = new THREE.LatheGeometry(pts, 20);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness,
    metalness: 0.12,
    clearcoat: 0.85,
    clearcoatRoughness: 0.15,
    sheen: 0.4,
    sheenColor: new THREE.Color('#fff5fb'),
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  group.add(body);

  // Knot collar at base
  const knotGeo = new THREE.ConeGeometry(0.11, 0.16, 10);
  const knotMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: Math.min(0.9, roughness + 0.25),
    metalness: 0.05,
  });
  const knot = new THREE.Mesh(knotGeo, knotMat);
  knot.position.y = -0.78;
  group.add(knot);

  // Metallic gold tie ring
  const ringGeo = new THREE.TorusGeometry(0.065, 0.018, 8, 16);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xf3d28f,
    metalness: 0.9,
    roughness: 0.2,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.72;
  group.add(ring);

  // Wavy ribbon using TubeGeometry
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.76, 0),
    new THREE.Vector3(0.08, -1.2, 0.05),
    new THREE.Vector3(-0.07, -1.7, -0.04),
    new THREE.Vector3(0.05, -2.25, 0.03),
  ]);
  const ribbonGeo = new THREE.TubeGeometry(curve, 16, 0.012, 6, false);
  const ribbon = new THREE.Mesh(ribbonGeo, ringMat);
  group.add(ribbon);

  return group;
}

function createButterflyGroup(tintHex: number): {
  group: THREE.Group;
  leftWing: THREE.Object3D;
  rightWing: THREE.Object3D;
} {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xf3d28f,
    roughness: 0.3,
    metalness: 0.7,
  });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.22, 4, 8), bodyMat);
  body.rotation.x = Math.PI / 2;
  group.add(body);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(0.18, 0.22, 0.42, 0.18, 0.34, -0.02);
  wingShape.bezierCurveTo(0.28, -0.14, 0.22, -0.28, 0.06, -0.18);
  wingShape.lineTo(0, 0);
  const wingGeo = new THREE.ShapeGeometry(wingShape, 12);
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: tintHex,
    emissive: tintHex,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.3,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });

  const leftWing = new THREE.Group();
  const leftMesh = new THREE.Mesh(wingGeo, wingMat);
  leftMesh.rotation.x = -Math.PI / 2;
  leftWing.add(leftMesh);

  const rightWing = new THREE.Group();
  const rightMesh = new THREE.Mesh(wingGeo, wingMat);
  rightMesh.rotation.x = -Math.PI / 2;
  rightMesh.scale.x = -1;
  rightWing.add(rightMesh);

  group.add(leftWing);
  group.add(rightWing);

  return { group, leftWing, rightWing };
}

function createHeartMesh(colorHex: number): THREE.Mesh {
  const s = new THREE.Shape();
  s.moveTo(0, -0.22);
  s.bezierCurveTo(0.26, -0.02, 0.34, 0.26, 0.15, 0.32);
  s.bezierCurveTo(0.05, 0.35, 0, 0.22, 0, 0.16);
  s.bezierCurveTo(0, 0.22, -0.05, 0.35, -0.15, 0.32);
  s.bezierCurveTo(-0.34, 0.26, -0.26, -0.02, 0, -0.22);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.025,
    bevelThickness: 0.025,
  });
  geo.center();
  const mat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.32,
    roughness: 0.22,
    metalness: 0.2,
    clearcoat: 0.8,
  });
  return new THREE.Mesh(geo, mat);
}

function createFlowerGroup(petalHex: number): THREE.Group {
  const group = new THREE.Group();
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.11, 0.14, 0, 0.28);
  petalShape.quadraticCurveTo(-0.11, 0.14, 0, 0);
  const petalGeo = new THREE.ShapeGeometry(petalShape, 8);
  const petalMat = new THREE.MeshStandardMaterial({
    color: petalHex,
    emissive: petalHex,
    emissiveIntensity: 0.22,
    roughness: 0.55,
    metalness: 0.05,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
  });
  for (let i = 0; i < 6; i += 1) {
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.rotation.z = (i * Math.PI * 2) / 6;
    p.rotation.x = 0.28;
    group.add(p);
  }
  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xf3d28f,
      emissive: 0xd4a650,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.65,
    })
  );
  group.add(center);
  return group;
}

export function UniverseCanvas({ mood, reducedMotion }: UniverseCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const moodRef = useRef<UniverseMood>(mood);
  const reducedRef = useRef<boolean>(reducedMotion);
  moodRef.current = mood;
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = window.innerWidth;
    const height = window.innerHeight;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x110a24, 0.022);
    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 140);
    camera.position.set(0, 0.4, 15.5);

    // Warm/cool balanced lighting rig
    const hemi = new THREE.HemisphereLight(0xd8c8ff, 0x2a143e, 1.1);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe2be, 1.85);
    keyLight.position.set(9, 12, 11);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf9a8d4, 1.25);
    rimLight.position.set(-10, -2, -8);
    scene.add(rimLight);

    // Atmospheric gradient sky dome
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uColorTop: { value: new THREE.Color('#0c0b24') },
        uColorMid: { value: new THREE.Color('#271647') },
        uColorBottom: { value: new THREE.Color('#47204f') },
        uGlow: { value: new THREE.Color('#f3d28f') },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        uniform vec3 uColorTop;
        uniform vec3 uColorMid;
        uniform vec3 uColorBottom;
        uniform vec3 uGlow;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 col = mix(uColorBottom, uColorMid, smoothstep(0.0, 0.52, h));
          col = mix(col, uColorTop, smoothstep(0.45, 1.0, h));
          float horizonBand = exp(-pow((dir.y + 0.14) * 3.8, 2.0)) * 0.14;
          col += uGlow * horizonBand;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(68, 24, 16), skyMat);
    scene.add(skyDome);

    // Sparkling starfield & golden dust
    const glowTex = createGlowTexture('#fff8e6', '#d8b4fe');
    const starCount = 460;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color('#fff5e0'),
      new THREE.Color('#f9a8d4'),
      new THREE.Color('#c4b5fd'),
      new THREE.Color('#f3d28f'),
    ];
    for (let i = 0; i < starCount; i += 1) {
      const r = 14 + Math.random() * 34;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) * 0.7;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 8;
      const c = palette[i % palette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.42,
      map: glowTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Floating composite balloons framed cleanly along outer left/right sky margins
    const balloonColors = [0xf9a8d4, 0xc4b5fd, 0xf3d28f, 0xe879a8, 0xa78bfa, 0xfce1b6, 0xf5b3d0, 0xd4a650];
    const balloons: Array<{
      group: THREE.Group;
      baseX: number;
      baseY: number;
      baseZ: number;
      phase: number;
      speed: number;
    }> = [];
    for (let i = 0; i < 8; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const baseX = side * (11.2 + (i % 4) * 1.45);
      const baseY = -3.8 + (i % 4) * 2.55;
      const baseZ = -4.2 - (i % 3) * 3.4;
      const b = createBalloonGroup(balloonColors[i % balloonColors.length], i % 3 === 0 ? 0.16 : 0.36);
      b.position.set(baseX, baseY, baseZ);
      const s = 0.78 + (i % 3) * 0.18;
      b.scale.setScalar(s);
      scene.add(b);
      balloons.push({ group: b, baseX, baseY, baseZ, phase: i * 1.17, speed: 0.42 + (i % 3) * 0.11 });
    }

    // Fluttering 3D butterflies gliding along wide outer figure-eight paths
    const butterflies: Array<{
      group: THREE.Group;
      leftWing: THREE.Object3D;
      rightWing: THREE.Object3D;
      radiusX: number;
      radiusY: number;
      baseZ: number;
      speed: number;
      phase: number;
    }> = [];
    const bfColors = [0xf9a8d4, 0xf3d28f, 0xc4b5fd, 0xfbcfe8, 0xddd6fe];
    for (let i = 0; i < 5; i += 1) {
      const bf = createButterflyGroup(bfColors[i]);
      bf.group.scale.setScalar(0.95 + (i % 2) * 0.25);
      scene.add(bf.group);
      butterflies.push({
        ...bf,
        radiusX: 11.2 + i * 1.1,
        radiusY: 4.2 + (i % 2) * 1.2,
        baseZ: -4.2 - i * 1.6,
        speed: 0.22 + i * 0.05,
        phase: i * 1.6,
      });
    }

    // Floating hearts & flowers framing the outer sky
    const floaters: Array<{
      obj: THREE.Object3D;
      baseX: number;
      baseY: number;
      baseZ: number;
      phase: number;
      drift: number;
    }> = [];
    for (let i = 0; i < 7; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const heart = createHeartMesh(i % 2 === 0 ? 0xf9a8d4 : 0xf3d28f);
      const x = side * (9.4 + (i % 3) * 2.0);
      const y = -3.4 + i * 1.15;
      const z = -3.8 - (i % 3) * 2.4;
      heart.position.set(x, y, z);
      heart.scale.setScalar(0.76);
      scene.add(heart);
      floaters.push({ obj: heart, baseX: x, baseY: y, baseZ: z, phase: i * 0.9, drift: 0.45 });
    }
    for (let i = 0; i < 8; i += 1) {
      const side = i % 2 === 0 ? 1 : -1;
      const flower = createFlowerGroup(i % 3 === 0 ? 0xfbcfe8 : i % 3 === 1 ? 0xddd6fe : 0xfde68a);
      const x = side * (9.8 + (i % 4) * 1.55);
      const y = -4.0 + (i % 4) * 2.65;
      const z = -4.4 - (i % 3) * 2.1;
      flower.position.set(x, y, z);
      flower.scale.setScalar(1.02);
      scene.add(flower);
      floaters.push({ obj: flower, baseX: x, baseY: y, baseZ: z, phase: i * 1.35 + 0.5, drift: 0.35 });
    }

    // Golden drifting dust particles
    const dustCount = 140;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      dustPos[i * 3] = (Math.random() - 0.5) * 28;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      dustPos[i * 3 + 2] = -2 - Math.random() * 16;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTex,
      color: 0xf3d28f,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Subtle pointer parallax
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const renderFrame = (elapsed: number, dt: number) => {
      const calm = reducedRef.current ? 0.12 : 1;
      const currentMood = moodRef.current;

      // Damped pointer parallax
      smoothMouseX = THREE.MathUtils.damp(smoothMouseX, targetMouseX * calm, 3.2, dt);
      smoothMouseY = THREE.MathUtils.damp(smoothMouseY, targetMouseY * calm, 3.2, dt);

      const moodZ =
        currentMood === 'finale'
          ? 13.8
          : currentMood === 'card' || currentMood === 'cake'
            ? 16.5
            : currentMood === 'universe'
              ? 17.5
              : 15.2;

      camera.position.x = smoothMouseX * 1.15;
      camera.position.y = 0.4 - smoothMouseY * 0.7;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, moodZ, 2.5, dt);
      camera.lookAt(_tempVec.set(0, 0, -2));

      // Gentle star rotation & sky mood tint
      stars.rotation.y = elapsed * 0.015 * calm;
      stars.rotation.x = Math.sin(elapsed * 0.03) * 0.04 * calm;
      dust.rotation.y = -elapsed * 0.024 * calm;
      dust.position.y = Math.sin(elapsed * 0.25) * 0.6 * calm;

      if (currentMood === 'finale') {
        skyMat.uniforms.uColorBottom.value.lerp(new THREE.Color('#5f235b'), Math.min(1, dt * 1.5));
        skyMat.uniforms.uGlow.value.lerp(new THREE.Color('#ffd89a'), Math.min(1, dt * 1.5));
      } else if (currentMood === 'cake') {
        skyMat.uniforms.uColorBottom.value.lerp(new THREE.Color('#4d2148'), Math.min(1, dt * 1.5));
      } else {
        skyMat.uniforms.uColorBottom.value.lerp(new THREE.Color('#411d4a'), Math.min(1, dt * 1.5));
      }

      // Balloons float smoothly
      for (let i = 0; i < balloons.length; i += 1) {
        const b = balloons[i];
        b.group.position.y = b.baseY + Math.sin(elapsed * b.speed * calm + b.phase) * 0.55;
        b.group.position.x = b.baseX + Math.cos(elapsed * b.speed * 0.5 * calm + b.phase) * 0.25;
        b.group.rotation.z = Math.sin(elapsed * 0.6 * calm + b.phase) * 0.08;
        b.group.rotation.y = elapsed * 0.14 * calm + b.phase;
      }

      // Butterflies flutter along airy figure-eight arcs
      for (let i = 0; i < butterflies.length; i += 1) {
        const bf = butterflies[i];
        const a = elapsed * bf.speed * calm + bf.phase;
        const x = Math.sin(a) * bf.radiusX;
        const y = Math.sin(a * 2) * bf.radiusY;
        const z = bf.baseZ + Math.cos(a) * 1.8;
        bf.group.position.set(x, y, z);
        bf.group.rotation.y = Math.atan2(Math.cos(a) * bf.radiusX, -Math.sin(a) * 1.8);
        const flap = Math.sin(elapsed * 9.5 * calm + bf.phase) * 0.78;
        bf.leftWing.rotation.z = flap;
        bf.rightWing.rotation.z = -flap;
      }

      // Hearts and flowers drift & shimmer
      for (let i = 0; i < floaters.length; i += 1) {
        const f = floaters[i];
        f.obj.position.y = f.baseY + Math.sin(elapsed * f.drift * calm + f.phase) * 0.45;
        f.obj.rotation.y = elapsed * 0.35 * calm + f.phase;
        f.obj.rotation.z = Math.sin(elapsed * 0.5 * calm + f.phase) * 0.2;
      }

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      renderFrame(elapsed, dt);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      disposeObjectTree(scene);
      glowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="universe-canvas"
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
