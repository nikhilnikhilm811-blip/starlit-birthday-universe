import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Wind, Flame, ArrowRight } from 'lucide-react';
import {
  applyStudioEnvironment,
  createCandleStripeTexture,
  createContactShadowTexture,
  createFrostingBumpTexture,
  createGlowTexture,
  createSmokeTexture,
  detectSoftwareGl,
  disposeObjectTree,
  scheduleAfterDraw,
} from '../utils/threeHelpers';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';

interface CakeStageProps {
  onBlowCandles: () => void;
  onContinue: () => void;
  reducedMotion: boolean;
}

interface SmokeParticle {
  sprite: THREE.Sprite;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export function CakeStage({ onBlowCandles, onContinue, reducedMotion }: CakeStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [candlesLit, setCandlesLit] = useState(true);
  const [justCelebrated, setJustCelebrated] = useState(false);

  const litRef = useRef(true);
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  const triggerSmokeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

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
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 3.3, 8.6);
    camera.lookAt(0, 1.55, 0);

    // 3-point warm/cool lighting rig
    const hemi = new THREE.HemisphereLight(0xebd8ff, 0x381d48, 1.0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe6c7, 2.0);
    keyLight.position.set(6, 9, 7);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 25;
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -2;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf9a8d4, 1.2);
    rimLight.position.set(-6, 4, -6);
    scene.add(rimLight);

    const cakeRoot = new THREE.Group();
    scene.add(cakeRoot);

    // Contact shadow disc grounded under stand
    const shadowTex = createContactShadowTexture();
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(2.75, 32),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.015;
    cakeRoot.add(shadowDisc);

    // Sculpted pedestal cake stand (LatheGeometry + champagne gold metallic rim)
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xf3d28f,
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.5,
    });
    const standPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(1.15, 0),
      new THREE.Vector2(1.05, 0.14),
      new THREE.Vector2(0.42, 0.25),
      new THREE.Vector2(0.32, 0.62),
      new THREE.Vector2(0.55, 0.72),
      new THREE.Vector2(2.15, 0.8),
      new THREE.Vector2(2.22, 0.9),
      new THREE.Vector2(0.01, 0.9),
    ];
    const standMesh = new THREE.Mesh(
      new THREE.LatheGeometry(standPts, 36),
      new THREE.MeshPhysicalMaterial({
        color: 0xfff8f2,
        roughness: 0.24,
        metalness: 0.12,
        clearcoat: 0.85,
      })
    );
    standMesh.receiveShadow = !isSoftwareGl;
    standMesh.castShadow = !isSoftwareGl;
    cakeRoot.add(standMesh);

    const standTrim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.032, 10, 48), goldMat);
    standTrim.rotation.x = Math.PI / 2;
    standTrim.position.y = 0.87;
    cakeRoot.add(standTrim);

    const bumpTex = createFrostingBumpTexture();
    const makeTier = (
      radius: number,
      heightTier: number,
      yBottom: number,
      colorHex: number,
      dripHex: number
    ) => {
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.72,
        metalness: 0.02,
        bumpMap: bumpTex,
        bumpScale: 0.04,
      });
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.02, heightTier, 36), mat);
      cyl.position.y = yBottom + heightTier / 2;
      cyl.castShadow = !isSoftwareGl;
      cyl.receiveShadow = !isSoftwareGl;
      cakeRoot.add(cyl);

      // Glossy ganache/icing cap rim
      const icingMat = new THREE.MeshPhysicalMaterial({
        color: dripHex,
        roughness: 0.25,
        metalness: 0.04,
        clearcoat: 0.75,
      });
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(radius + 0.025, radius + 0.025, 0.09, 36),
        icingMat
      );
      cap.position.y = yBottom + heightTier - 0.01;
      cakeRoot.add(cap);

      // Decorative frosting drips around circumference
      const dripCount = Math.floor(radius * 10);
      const dripGeo = new THREE.CapsuleGeometry(0.055, 0.16, 4, 8);
      for (let i = 0; i < dripCount; i += 1) {
        const angle = (Math.PI * 2 * i) / dripCount;
        const drip = new THREE.Mesh(dripGeo, icingMat);
        const lenScale = 0.65 + (i % 3) * 0.42;
        drip.scale.set(1, lenScale, 0.8);
        drip.position.set(
          Math.cos(angle) * (radius + 0.015),
          yBottom + heightTier - 0.14 * lenScale,
          Math.sin(angle) * (radius + 0.015)
        );
        cakeRoot.add(drip);
      }
    };

    makeTier(1.75, 0.86, 0.9, 0xfbcfe8, 0xfff5fa);
    makeTier(1.28, 0.74, 1.76, 0xddd6fe, 0xf5eeff);
    makeTier(0.86, 0.62, 2.5, 0xfff1f5, 0xfce7b2);

    // Instanced golden pearl border around base of each tier
    const pearlGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const pearlPositions: Array<[number, number, number]> = [];
    const rings: Array<{ r: number; y: number; n: number }> = [
      { r: 1.79, y: 0.96, n: 32 },
      { r: 1.32, y: 1.81, n: 26 },
      { r: 0.9, y: 2.55, n: 20 },
    ];
    rings.forEach(({ r, y, n }) => {
      for (let i = 0; i < n; i += 1) {
        const a = (Math.PI * 2 * i) / n;
        pearlPositions.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
    });
    const pearls = new THREE.InstancedMesh(pearlGeo, goldMat, pearlPositions.length);
    const dummy = new THREE.Object3D();
    pearlPositions.forEach((p, idx) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.updateMatrix();
      pearls.setMatrixAt(idx, dummy.matrix);
    });
    pearls.computeBoundingSphere();
    cakeRoot.add(pearls);

    // Rose bud accents on middle tier
    const roseMat = new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      roughness: 0.52,
      metalness: 0.05,
    });
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI * 2 * i) / 6;
      const rose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 1), roseMat);
      rose.position.set(Math.cos(a) * 1.15, 2.56, Math.sin(a) * 1.15);
      rose.scale.y = 0.72;
      cakeRoot.add(rose);
    }

    // Five striped candles with glowing flames
    const stripeTex = createCandleStripeTexture('#fff8f2', '#f9a8d4');
    const stripeTex2 = createCandleStripeTexture('#f3e8ff', '#d4a650');
    const glowTex = createGlowTexture('#fff8c4', '#ff9d42');
    const smokeTex = createSmokeTexture();

    const candleCoords: Array<[number, number]> = [
      [0, 0],
      [0.44, 0.25],
      [-0.44, 0.25],
      [0.28, -0.42],
      [-0.28, -0.42],
    ];

    const flames: THREE.Mesh[] = [];
    const halos: THREE.Sprite[] = [];
    const candleTops: THREE.Vector3[] = [];
    const flameLight = new THREE.PointLight(0xffcb74, 3.2, 7.5, 2);
    flameLight.position.set(0, 4.15, 0);
    cakeRoot.add(flameLight);

    const flameGeo = new THREE.ConeGeometry(0.065, 0.26, 10);
    flameGeo.translate(0, 0.13, 0);

    candleCoords.forEach(([x, z], idx) => {
      const h = idx === 0 ? 0.72 : 0.58;
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.056, h, 14),
        new THREE.MeshStandardMaterial({
          map: idx % 2 === 0 ? stripeTex : stripeTex2,
          color: 0xffffff,
          roughness: 0.42,
        })
      );
      body.position.set(x, 3.12 + h / 2, z);
      cakeRoot.add(body);

      const wick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.01, 0.08, 6),
        new THREE.MeshStandardMaterial({ color: 0x241820, roughness: 0.9 })
      );
      wick.position.set(x, 3.12 + h + 0.03, z);
      cakeRoot.add(wick);

      const flameMat = new THREE.MeshBasicMaterial({
        color: 0xffdf7a,
        transparent: true,
        opacity: 0.95,
      });
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(x, 3.12 + h + 0.06, z);
      cakeRoot.add(flame);
      flames.push(flame);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.position.set(x, 3.12 + h + 0.18, z);
      halo.scale.set(0.62, 0.62, 1);
      cakeRoot.add(halo);
      halos.push(halo);

      candleTops.push(new THREE.Vector3(x, 3.12 + h + 0.1, z));
    });

    const smokeParticles: SmokeParticle[] = [];
    triggerSmokeRef.current = () => {
      candleTops.forEach((origin) => {
        for (let i = 0; i < 6; i += 1) {
          const mat = new THREE.SpriteMaterial({
            map: smokeTex,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
          });
          const sprite = new THREE.Sprite(mat);
          sprite.position.set(
            origin.x + (Math.random() - 0.5) * 0.08,
            origin.y + i * 0.06,
            origin.z + (Math.random() - 0.5) * 0.08
          );
          sprite.scale.setScalar(0.18 + Math.random() * 0.12);
          cakeRoot.add(sprite);
          smokeParticles.push({
            sprite,
            vx: (Math.random() - 0.5) * 0.35,
            vy: 0.55 + Math.random() * 0.45,
            vz: (Math.random() - 0.5) * 0.35,
            life: 0,
            maxLife: 1.9 + Math.random() * 0.9,
          });
        }
      });
    };

    const handleResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const calm = reducedRef.current ? 0.15 : 1;

      cakeRoot.rotation.y = Math.sin(t * 0.32 * calm) * 0.45;

      const isLit = litRef.current;
      flameLight.intensity = isLit
        ? 3.0 + Math.sin(t * 14) * 0.38
        : THREE.MathUtils.damp(flameLight.intensity, 0, 5, dt);

      flames.forEach((flame, idx) => {
        if (isLit) {
          flame.visible = true;
          const flick = 0.88 + Math.sin(t * 16 + idx * 1.9) * 0.16;
          flame.scale.set(0.95, flick * 1.05, 0.95);
          flame.rotation.z = Math.sin(t * 9 + idx) * 0.12;
        } else {
          flame.scale.lerp(new THREE.Vector3(0.01, 0.01, 0.01), Math.min(1, dt * 10));
          if (flame.scale.y < 0.04) flame.visible = false;
        }
      });

      halos.forEach((halo, idx) => {
        const mat = halo.material as THREE.SpriteMaterial;
        if (isLit) {
          mat.opacity = 0.72 + Math.sin(t * 12 + idx) * 0.18;
          const sc = 0.56 + Math.sin(t * 10 + idx * 2) * 0.08;
          halo.scale.set(sc, sc, 1);
        } else {
          mat.opacity = Math.max(0, mat.opacity - dt * 3.5);
        }
      });

      for (let i = smokeParticles.length - 1; i >= 0; i -= 1) {
        const sp = smokeParticles[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          cakeRoot.remove(sp.sprite);
          sp.sprite.material.dispose();
          smokeParticles.splice(i, 1);
          continue;
        }
        const p = sp.life / sp.maxLife;
        sp.sprite.position.x += sp.vx * dt + Math.sin(t * 3 + i) * 0.15 * dt;
        sp.sprite.position.y += sp.vy * dt;
        sp.sprite.position.z += sp.vz * dt;
        sp.sprite.scale.setScalar(0.18 + p * 0.68);
        sp.sprite.material.opacity = (1 - p) * 0.55;
      }

      renderer.render(scene, camera);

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
      triggerSmokeRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      disposeObjectTree(scene);
      shadowTex.dispose();
      bumpTex.dispose();
      stripeTex.dispose();
      stripeTex2.dispose();
      glowTex.dispose();
      smokeTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleBlow = () => {
    if (!candlesLit) return;
    litRef.current = false;
    setCandlesLit(false);
    setJustCelebrated(true);
    triggerSmokeRef.current?.();
    onBlowCandles();
  };

  const handleRelight = () => {
    litRef.current = true;
    setCandlesLit(true);
  };

  return (
    <section
      aria-label="3D Birthday Cake Celebration"
      className="relative z-10 min-h-[100svh] w-full flex flex-col items-center justify-center px-4 sm:px-5 py-12 sm:py-14"
    >
      <div className="text-center max-w-xl mb-3">
        <p className="font-cinzel text-xs tracking-[0.26em] text-[#f3d28f]/90 mb-2">
          Chapter Two · Make Your Birthday Wish
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#fff5f9] mb-2">
          {candlesLit ? 'Close Your Eyes & Blow the Candles' : 'Your Wish Is On Its Way'}
        </h2>
        <p className="font-body text-sm sm:text-base text-[#e4d4f5]/82">
          {candlesLit
            ? `Five golden flames lit just for you, ${BIRTHDAY_CONFIG.friendName}.`
            : 'May every quiet wish in your heart bloom brightly this year.'}
        </p>
      </div>

      {/* Interactive 3D Cake Viewport */}
      <div className="w-full max-w-[680px] h-[340px] sm:h-[420px] relative">
        <div
          ref={mountRef}
          data-testid="cake-canvas"
          className="w-full h-full"
          aria-label="Three-tier frosted birthday cake with candles"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
        {candlesLit ? (
          <button
            type="button"
            onClick={handleBlow}
            className="btn-champagne inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full font-cinzel text-sm font-semibold tracking-wider cursor-pointer whitespace-nowrap"
          >
            <Wind className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Blow the Candles</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleRelight}
              className="btn-outline-gold inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Relight Candles</span>
            </button>
            <button
              type="button"
              onClick={onContinue}
              className="btn-champagne inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full font-cinzel text-sm font-semibold tracking-wider cursor-pointer whitespace-nowrap"
            >
              <span>Unlock Your Memories</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {justCelebrated && !candlesLit && (
        <p className="mt-5 font-script text-3xl text-gold-gradient text-center">
          Happy Birthday, {BIRTHDAY_CONFIG.friendName} — cheers to magic ahead!
        </p>
      )}
    </section>
  );
}
