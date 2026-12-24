import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Gift, Sparkles } from 'lucide-react';
import {
  applyStudioEnvironment,
  createContactShadowTexture,
  createGlowTexture,
  detectSoftwareGl,
  disposeObjectTree,
  scheduleAfterDraw,
} from '../utils/threeHelpers';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';

interface GiftBoxSectionProps {
  onOpenGift: () => void;
  reducedMotion: boolean;
}

export function GiftBoxSection({ onOpenGift, reducedMotion }: GiftBoxSectionProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);
  const openedRef = useRef(false);
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 520;
    const height = container.clientHeight || 360;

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
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 3.2, 6.9);
    camera.lookAt(0, 1.0, 0);

    const hemi = new THREE.HemisphereLight(0xe5d4ff, 0x351742, 1.1);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffe7c2, 2.0);
    key.position.set(5, 8, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xf9a8d4, 1.3);
    rim.position.set(-5, 3, -5);
    scene.add(rim);

    const giftGroup = new THREE.Group();
    scene.add(giftGroup);

    // Soft contact shadow
    const shadowTex = createContactShadowTexture();
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(2.2, 32),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.01;
    giftGroup.add(shadow);

    const velvetBoxMat = new THREE.MeshPhysicalMaterial({
      color: 0x6b2f7a,
      roughness: 0.65,
      metalness: 0.08,
      sheen: 0.7,
      sheenColor: new THREE.Color('#fbcfe8'),
    });
    const goldRibbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xf3d28f,
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 0.6,
    });

    // Base cube body
    const baseBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 2.0), velvetBoxMat);
    baseBody.position.y = 0.76;
    giftGroup.add(baseBody);

    // Crossed ribbons on base
    const rBase1 = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.52, 0.28), goldRibbonMat);
    rBase1.position.y = 0.76;
    giftGroup.add(rBase1);
    const rBase2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.52, 2.04), goldRibbonMat);
    rBase2.position.y = 0.76;
    giftGroup.add(rBase2);

    // Hinged lid pivot at rear edge
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 1.52, -1.04);
    giftGroup.add(lidPivot);

    const lidBody = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.42, 2.14), velvetBoxMat);
    lidBody.position.set(0, 0.21, 1.04);
    lidPivot.add(lidBody);

    const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.44, 0.3), goldRibbonMat);
    lidRib1.position.set(0, 0.21, 1.04);
    lidPivot.add(lidRib1);
    const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.44, 2.18), goldRibbonMat);
    lidRib2.position.set(0, 0.21, 1.04);
    lidPivot.add(lidRib2);

    // Sculpted bow loops on top of lid
    for (let i = 0; i < 4; i += 1) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 10, 24), goldRibbonMat);
      loop.position.set(0, 0.56, 1.04);
      loop.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
      loop.rotation.x = 0.45;
      loop.translateX(0.22);
      lidPivot.add(loop);
    }
    const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), goldRibbonMat);
    bowCenter.position.set(0, 0.56, 1.04);
    lidPivot.add(bowCenter);

    // Glowing inner core light + rising golden stars
    const glowTex = createGlowTexture('#fff6ce', '#f9a8d4');
    const starCount = 64;
    const starPositions = new Float32Array(starCount * 3);
    const starSpeeds = new Float32Array(starCount);
    for (let i = 0; i < starCount; i += 1) {
      starPositions[i * 3] = (Math.random() - 0.5) * 1.4;
      starPositions[i * 3 + 1] = 1.2 + Math.random() * 0.4;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
      starSpeeds[i] = 0.9 + Math.random() * 1.6;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.34,
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const starBurst = new THREE.Points(starGeo, starMat);
    giftGroup.add(starBurst);

    const innerLight = new THREE.PointLight(0xffde8a, 0, 6.5, 2);
    innerLight.position.set(0, 1.65, 0);
    giftGroup.add(innerLight);

    const handleResize = () => {
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 360;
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
      const calm = reducedRef.current ? 0.12 : 1;

      giftGroup.rotation.y = Math.sin(t * 0.45 * calm) * 0.52;
      giftGroup.position.y = Math.sin(t * 1.1 * calm) * 0.08;

      const targetLid = openedRef.current ? -1.85 : 0;
      lidPivot.rotation.x = THREE.MathUtils.damp(lidPivot.rotation.x, targetLid, 4.2, dt);

      const targetLight = openedRef.current ? 5.2 : 0;
      innerLight.intensity = THREE.MathUtils.damp(innerLight.intensity, targetLight, 3.8, dt);

      if (openedRef.current) {
        starMat.opacity = THREE.MathUtils.damp(starMat.opacity, 0.95, 3, dt);
        const attr = starGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < starCount; i += 1) {
          let y = attr.getY(i) + starSpeeds[i] * dt;
          if (y > 4.2) y = 1.2;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      } else {
        starMat.opacity = THREE.MathUtils.damp(starMat.opacity, 0, 5, dt);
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
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      disposeObjectTree(scene);
      shadowTex.dispose();
      glowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleToggle = () => {
    const next = !opened;
    openedRef.current = next;
    setOpened(next);
    if (next) onOpenGift();
  };

  return (
    <section id="gift" className="relative z-10 py-24 px-5 sm:px-8 max-w-5xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <p className="font-cinzel text-xs tracking-[0.26em] text-[#f3d28f]/90 mb-3">
          Chapter Two · Surprise Gift
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#fff5f9] mb-3">
          Unwrap Something Made With Heart
        </h2>
        <p className="font-body text-sm sm:text-base text-[#e3d3f3]/80">
          Tap the velvet gift box below to spring open its ribboned lid and release a shower of golden stars.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="flex flex-col items-center">
          <div
            ref={mountRef}
            data-testid="gift-canvas"
            onClick={handleToggle}
            className="w-full h-[300px] sm:h-[360px] cursor-pointer"
            aria-label="Interactive 3D gift box with golden ribbon"
          />
          <button
            type="button"
            onClick={handleToggle}
            className="btn-champagne inline-flex items-center gap-2.5 px-7 py-3 rounded-full font-cinzel text-sm font-semibold tracking-wider cursor-pointer mt-2"
          >
            {opened ? (
              <>
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Close Gift Box</span>
              </>
            ) : (
              <>
                <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open Your Gift</span>
              </>
            )}
          </button>
        </div>

        <div
          className={`surface-velvet rounded-3xl p-7 sm:p-9 transition-all duration-500 ${
            opened ? 'opacity-100 translate-y-0' : 'opacity-80'
          }`}
        >
          {opened ? (
            <>
              <p className="font-cinzel text-xs tracking-[0.22em] text-[#f3d28f] mb-2">
                Unlocked For {BIRTHDAY_CONFIG.friendName}
              </p>
              <h3 className="font-script text-4xl sm:text-5xl text-gold-gradient leading-tight mb-4">
                {BIRTHDAY_CONFIG.giftMessageTitle}
              </h3>
              <p className="font-body text-sm sm:text-base text-[#eee2fa]/90 leading-[1.75]">
                {BIRTHDAY_CONFIG.giftMessageBody}
              </p>
            </>
          ) : (
            <div className="text-center py-6">
              <Gift className="w-9 h-9 text-[#f3d28f]/70 mx-auto mb-4" aria-hidden="true" />
              <h3 className="font-display text-2xl text-[#fff5f9] mb-2">
                A Hidden Note Awaits Inside
              </h3>
              <p className="font-body text-sm text-[#d8c6ed]/75 max-w-sm mx-auto leading-relaxed">
                Click the 3D gift box or press Open Your Gift to reveal your birthday voucher and promise.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
