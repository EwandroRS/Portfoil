import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  LOGO_SHARD_GEOMETRY,
  type LogoPartKey,
} from '../data/projectsManifest';
import { LogoIntroSvg } from './LogoIntroSvg';

export interface Logo3DStageProps {
  isRevealed: boolean;
  isPaused: boolean;
  reducedMotion: boolean;
  mappedParts: readonly LogoPartKey[];
  externalHoverPart: LogoPartKey | null;
  onHoverPart: (part: LogoPartKey | null) => void;
  onSelectPart: (part: LogoPartKey) => void;
}

const CAMERA_FOV = 35;
const CAMERA_Z = 6.5;
const CLICK_MAX_DISTANCE_PX = 6;
const CLICK_MAX_DURATION_MS = 450;
const SETTLE_EPSILON = 0.0005;

function createPartShape(
  points: ReadonlyArray<readonly [number, number]>,
  scale: number
): THREE.Shape {
  const shape = new THREE.Shape();
  points.forEach(([svgX, svgY], index) => {
    const x = (svgX - 100) * scale;
    const y = -(svgY - 100) * scale;
    if (index === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  });
  shape.closePath();
  return shape;
}

function Logo3DStage({
  isRevealed,
  isPaused,
  reducedMotion,
  mappedParts,
  externalHoverPart,
  onHoverPart,
  onSelectPart,
}: Logo3DStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const isRevealedRef = useRef(isRevealed);
  isRevealedRef.current = isRevealed;

  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const mappedPartsRef = useRef<readonly LogoPartKey[]>(mappedParts);
  mappedPartsRef.current = mappedParts;

  const externalHoverRef = useRef(externalHoverPart);
  externalHoverRef.current = externalHoverPart;

  const onHoverPartRef = useRef(onHoverPart);
  onHoverPartRef.current = onHoverPart;

  const onSelectPartRef = useRef(onSelectPart);
  onSelectPartRef.current = onSelectPart;

  const loopControllerRef = useRef<{
    syncPaused: () => void;
    syncMappedParts: () => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    loopControllerRef.current?.syncPaused();
  }, [isPaused]);

  useEffect(() => {
    loopControllerRef.current?.syncMappedParts();
  }, [mappedParts]);

  useEffect(() => {
    loopControllerRef.current?.requestRender();
  }, [isRevealed, reducedMotion, externalHoverPart]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;

    const disposables: Array<{ dispose: () => void }> = [];
    let renderer: THREE.WebGLRenderer | null = null;
    let pmremGenerator: THREE.PMREMGenerator | null = null;
    let envRenderTarget: THREE.WebGLRenderTarget | null = null;
    let domEl: HTMLCanvasElement | null = null;

    const cleanupPartialResources = () => {
      for (let i = 0; i < disposables.length; i++) {
        disposables[i].dispose();
      }
      disposables.length = 0;
      envRenderTarget?.dispose();
      envRenderTarget = null;
      pmremGenerator?.dispose();
      pmremGenerator = null;
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
      if (domEl && domEl.parentNode === container) {
        container.removeChild(domEl);
      }
      domEl = null;
    };

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let logoGroup: THREE.Group;

    interface MeshEntry {
      key: LogoPartKey;
      mesh: THREE.Mesh;
      material: THREE.MeshStandardMaterial;
      edgeMaterial: THREE.LineBasicMaterial;
    }

    let entries: MeshEntry[];

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });

      const gl = renderer.getContext();
      if (!gl || gl.isContextLost()) {
        throw new Error('WebGL context unavailable');
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      domEl = renderer.domElement;
      container.appendChild(domEl);

      scene = new THREE.Scene();

      camera = new THREE.PerspectiveCamera(
        CAMERA_FOV,
        width / height,
        0.1,
        50
      );
      camera.position.set(0, 0, CAMERA_Z);

      // Iluminação limpa com RoomEnvironment + rim lights
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnvironment = new RoomEnvironment();
      envRenderTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
      scene.environment = envRenderTarget.texture;
      roomEnvironment.dispose();

      const rimLightTop = new THREE.DirectionalLight('#FFFFFF', 1.4);
      rimLightTop.position.set(3, 5, 4);
      scene.add(rimLightTop);

      const rimLightBack = new THREE.DirectionalLight('#D4D4D8', 0.9);
      rimLightBack.position.set(-4, -2, -3);
      scene.add(rimLightBack);

      logoGroup = new THREE.Group();
      scene.add(logoGroup);

      // Escala exata para alinhar 1:1 o viewBox 200x200 do SVG com o plano Z=0 da câmera
      const visibleHeight =
        2 * Math.tan((CAMERA_FOV * Math.PI) / 360) * CAMERA_Z;
      const svgToWorldScale = visibleHeight / 200;
      const extrudeDepth = 0.24;

      entries = LOGO_SHARD_GEOMETRY.map((def) => {
        const shape = createPartShape(def.points, svgToWorldScale);
        const geometry = new THREE.ExtrudeGeometry(shape, {
          depth: extrudeDepth,
          bevelEnabled: true,
          bevelThickness: 0.03,
          bevelSize: 0.022,
          bevelSegments: 2,
          curveSegments: 4,
        });
        geometry.translate(0, 0, -extrudeDepth / 2);

        // MeshStandardMaterial leve (sem render pass extra de transmission) preservando o visual translúcido monocromático
        const material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(def.color),
          transparent: true,
          opacity: 0.78,
          roughness: 0.2,
          metalness: 0.28,
          envMapIntensity: 1.2,
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.userData.partKey = def.key;

        const edgesGeometry = new THREE.EdgesGeometry(geometry, 24);
        const edgeMaterial = new THREE.LineBasicMaterial({
          color: new THREE.Color(def.color),
          transparent: true,
          opacity: 0.26,
        });
        const edges = new THREE.LineSegments(edgesGeometry, edgeMaterial);
        mesh.add(edges);

        logoGroup.add(mesh);
        disposables.push(geometry, material, edgesGeometry, edgeMaterial);

        return { key: def.key, mesh, material, edgeMaterial };
      });
    } catch {
      cleanupPartialResources();
      setWebglFailed(true);
      return;
    }

    const activeRenderer = renderer;
    const activeDomEl = domEl;

    // Estruturas pré-alocadas fora do loop para zero alocação por frame
    const allShardMeshes: THREE.Mesh[] = entries.map((e) => e.mesh);
    const interactiveMeshes: THREE.Mesh[] = [];
    const raycastHits: THREE.Intersection[] = [];

    const syncInteractiveMeshes = () => {
      interactiveMeshes.length = 0;
      const mapped = mappedPartsRef.current;
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        if (mapped.includes(entry.key)) {
          interactiveMeshes.push(entry.mesh);
        }
      }
    };
    syncInteractiveMeshes();

    // Estado de interação via Raycaster e ponteiro
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    let pointerInside = false;
    let raycastHoveredPart: LogoPartKey | null = null;
    let lastReportedHover: LogoPartKey | null = null;
    let pointerDownState: {
      part: LogoPartKey;
      x: number;
      y: number;
      time: number;
    } | null = null;
    let targetMouseX = 0;
    let targetMouseY = 0;

    // Giro inicial de perspectiva ao revelar o 3D
    let introSweepProgress = reducedMotionRef.current ? 1 : 0;
    let wasRevealed = isRevealedRef.current;

    // Controle de pausa automática (projeto aberto + IntersectionObserver + visibilitychange + WebGL context)
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let isContextLost = false;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const canRunLoop = () =>
      isInViewport && isTabVisible && !isPausedRef.current && !isContextLost;

    const raycastFromList = (meshes: THREE.Mesh[]): LogoPartKey | null => {
      if (meshes.length === 0) return null;
      raycastHits.length = 0;
      raycaster.setFromCamera(pointerNdc, camera);
      raycaster.intersectObjects(meshes, false, raycastHits);
      return raycastHits.length > 0
        ? ((raycastHits[0].object.userData.partKey as LogoPartKey) ?? null)
        : null;
    };

    const raycastHoveredShard = (): LogoPartKey | null =>
      raycastFromList(allShardMeshes);

    const raycastPart = (): LogoPartKey | null =>
      raycastFromList(interactiveMeshes);

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!canRunLoop()) {
        return;
      }

      const rawDelta = (now - lastTime) / 1000;
      lastTime = now;
      const delta = Math.min(Math.max(rawDelta, 0), 0.05);
      const isReducedMotion = reducedMotionRef.current;
      if (!isReducedMotion) {
        elapsed += delta;
      }

      const revealed = isRevealedRef.current;
      if (revealed && !wasRevealed) {
        wasRevealed = true;
        introSweepProgress = isReducedMotion ? 1 : 0;
      }

      // Raycasting independente nos 3 shards quando visível e com ponteiro sobre o canvas
      if (revealed && pointerInside) {
        raycastHoveredPart = raycastHoveredShard();
      } else if (!pointerInside) {
        raycastHoveredPart = null;
      }

      if (raycastHoveredPart !== lastReportedHover) {
        lastReportedHover = raycastHoveredPart;
        activeDomEl.dataset.hoveredShard = raycastHoveredPart ?? '';
        onHoverPartRef.current(raycastHoveredPart);
      }

      const mappedParts = mappedPartsRef.current;
      const isHoveredMapped =
        raycastHoveredPart !== null && mappedParts.includes(raycastHoveredPart);
      activeDomEl.style.cursor = isHoveredMapped ? 'pointer' : 'default';

      const activeHover = externalHoverRef.current ?? raycastHoveredPart;
      const pressedPart = pointerDownState?.part ?? null;
      const damp = isReducedMotion ? 1 : 1 - Math.exp(-9 * delta);

      let needsMoreFrames = false;

      // Rotação do grupo: 0° durante intro 2D; giro inicial + idle float + parallax após revelar
      if (!revealed) {
        logoGroup.rotation.set(0, 0, 0);
        logoGroup.position.set(0, 0, 0);
      } else {
        let sweepAngle = 0;
        if (!isReducedMotion) {
          if (introSweepProgress < 1) {
            introSweepProgress = Math.min(1, introSweepProgress + delta * 1.35);
          }
          const sweepEase = 1 - Math.pow(1 - introSweepProgress, 3);
          sweepAngle = Math.sin(sweepEase * Math.PI) * 0.24;
          needsMoreFrames = true;
        } else {
          introSweepProgress = 1;
        }

        const floatY = isReducedMotion ? 0 : Math.sin(elapsed * 1.45) * 0.055;
        const idleRotY = isReducedMotion
          ? 0.14
          : Math.sin(elapsed * 0.65) * 0.1 + 0.12;
        const idleRotX = isReducedMotion
          ? -0.06
          : Math.cos(elapsed * 0.55) * 0.04 - 0.05;

        const targetRotY = idleRotY + sweepAngle + targetMouseX * 0.28;
        const targetRotX = idleRotX - targetMouseY * 0.2;

        if (isReducedMotion) {
          logoGroup.rotation.y = targetRotY;
          logoGroup.rotation.x = targetRotX;
          logoGroup.position.y = floatY;
        } else {
          logoGroup.rotation.y += (targetRotY - logoGroup.rotation.y) * damp;
          logoGroup.rotation.x += (targetRotX - logoGroup.rotation.x) * damp;
          logoGroup.position.y += (floatY - logoGroup.position.y) * damp;
        }
      }

      // Elevação e destaque estritamente individuais: apenas o shard sob hover/foco/ativo se move; os outros dois permanecem em repouso
      const mappedEdgeRestOpacity = isReducedMotion
        ? 0.48
        : 0.44 + Math.sin(elapsed * 2.1) * 0.14;

      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const isMapped = mappedParts.includes(entry.key);
        let targetZ = 0;
        let targetY = 0;
        let targetOpacity = isMapped ? 0.8 : 0.7;
        let targetEdgeOpacity = isMapped ? mappedEdgeRestOpacity : 0.22;

        if (pressedPart && entry.key === pressedPart) {
          targetZ = 0.12;
          targetY = 0.01;
          targetOpacity = 0.96;
          targetEdgeOpacity = 0.82;
        } else if (!pressedPart && activeHover && entry.key === activeHover) {
          targetZ = 0.28;
          targetY = 0.04;
          targetOpacity = 0.94;
          targetEdgeOpacity = 0.65;
        }

        if (isReducedMotion) {
          entry.mesh.position.z = targetZ;
          entry.mesh.position.y = targetY;
          entry.material.opacity = targetOpacity;
          entry.edgeMaterial.opacity = targetEdgeOpacity;
        } else {
          const dz = targetZ - entry.mesh.position.z;
          const dy = targetY - entry.mesh.position.y;
          const do1 = targetOpacity - entry.material.opacity;
          const do2 = targetEdgeOpacity - entry.edgeMaterial.opacity;

          entry.mesh.position.z += dz * damp;
          entry.mesh.position.y += dy * damp;
          entry.material.opacity += do1 * damp;
          entry.edgeMaterial.opacity += do2 * damp;

          if (
            Math.abs(dz) > SETTLE_EPSILON ||
            Math.abs(dy) > SETTLE_EPSILON ||
            Math.abs(do1) > SETTLE_EPSILON ||
            Math.abs(do2) > SETTLE_EPSILON
          ) {
            needsMoreFrames = true;
          }
        }
      }

      activeRenderer.render(scene, camera);

      // Só mantém o loop contínuo quando realmente necessário (nunca a 60fps em repouso sob reducedMotion ou pré-revelação)
      if (needsMoreFrames && canRunLoop()) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const requestRender = () => {
      if (rafId === 0 && canRunLoop()) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resetPointerState = () => {
      pointerInside = false;
      pointerNdc.set(99, 99);
      targetMouseX = 0;
      targetMouseY = 0;
      raycastHoveredPart = null;
      pointerDownState = null;
      activeDomEl.style.cursor = 'default';
      activeDomEl.dataset.hoveredShard = '';
      if (lastReportedHover !== null) {
        lastReportedHover = null;
        onHoverPartRef.current(null);
      }
    };

    const updatePointerFromEvent = (event: PointerEvent) => {
      const rect = activeDomEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      targetMouseX = nx;
      targetMouseY = ny;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (isPausedRef.current || isContextLost) return;
      pointerInside = true;
      updatePointerFromEvent(event);
      requestRender();
    };

    const handlePointerLeave = () => {
      resetPointerState();
      requestRender();
    };

    const handlePointerCancel = () => {
      if (pointerDownState) {
        pointerDownState = null;
        requestRender();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (isPausedRef.current || !isRevealedRef.current || isContextLost) return;
      updatePointerFromEvent(event);
      const hitPart = raycastPart();
      pointerDownState = hitPart
        ? {
            part: hitPart,
            x: event.clientX,
            y: event.clientY,
            time: performance.now(),
          }
        : null;
      requestRender();
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (
        isPausedRef.current ||
        !isRevealedRef.current ||
        isContextLost ||
        !pointerDownState
      ) {
        pointerDownState = null;
        return;
      }

      const down = pointerDownState;
      pointerDownState = null;
      requestRender();

      const distance = Math.hypot(
        event.clientX - down.x,
        event.clientY - down.y
      );
      const duration = performance.now() - down.time;

      // Diferenciação entre arrastar/girar e clique/toque intencional
      if (
        distance >= CLICK_MAX_DISTANCE_PX ||
        duration >= CLICK_MAX_DURATION_MS
      ) {
        return;
      }

      updatePointerFromEvent(event);
      const hitPart = raycastPart();

      if (hitPart && hitPart === down.part) {
        onSelectPartRef.current(hitPart);
      }
    };

    let listenersAttached = false;

    const attachPointerListeners = () => {
      if (listenersAttached) return;
      activeDomEl.addEventListener('pointermove', handlePointerMove);
      activeDomEl.addEventListener('pointerleave', handlePointerLeave);
      activeDomEl.addEventListener('pointerdown', handlePointerDown);
      activeDomEl.addEventListener('pointerup', handlePointerUp);
      activeDomEl.addEventListener('pointercancel', handlePointerCancel);
      listenersAttached = true;
    };

    const detachPointerListeners = () => {
      if (!listenersAttached) return;
      activeDomEl.removeEventListener('pointermove', handlePointerMove);
      activeDomEl.removeEventListener('pointerleave', handlePointerLeave);
      activeDomEl.removeEventListener('pointerdown', handlePointerDown);
      activeDomEl.removeEventListener('pointerup', handlePointerUp);
      activeDomEl.removeEventListener('pointercancel', handlePointerCancel);
      listenersAttached = false;
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      isContextLost = true;
      stopLoop();
      resetPointerState();
    };

    const handleContextRestored = () => {
      isContextLost = false;
      if (!isPausedRef.current) {
        attachPointerListeners();
      }
      requestRender();
    };

    activeDomEl.addEventListener('webglcontextlost', handleContextLost, false);
    activeDomEl.addEventListener(
      'webglcontextrestored',
      handleContextRestored,
      false
    );

    if (!isPausedRef.current) {
      attachPointerListeners();
    }

    // ResizeObserver para manter proporção exata em qualquer viewport
    const resizeObserver = new ResizeObserver((observerEntries) => {
      if (isContextLost) return;
      const entry = observerEntries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 1);
      const h = Math.max(entry.contentRect.height, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      activeRenderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    loopControllerRef.current = {
      syncPaused: () => {
        if (isPausedRef.current) {
          stopLoop();
          detachPointerListeners();
          resetPointerState();
        } else {
          if (!isContextLost) {
            attachPointerListeners();
            requestRender();
          }
        }
      },
      syncMappedParts: syncInteractiveMeshes,
      requestRender,
    };

    const intersectionObserver = new IntersectionObserver(
      (observerEntries) => {
        isInViewport = observerEntries[0]?.isIntersecting ?? true;
        if (isInViewport) {
          requestRender();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        requestRender();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    requestRender();

    return () => {
      loopControllerRef.current = null;
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      detachPointerListeners();
      activeDomEl.removeEventListener(
        'webglcontextlost',
        handleContextLost,
        false
      );
      activeDomEl.removeEventListener(
        'webglcontextrestored',
        handleContextRestored,
        false
      );
      cleanupPartialResources();
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className="flex h-full w-full items-center justify-center select-none"
        aria-hidden="true"
      >
        <LogoIntroSvg className="h-full w-full opacity-90" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-none select-none"
      aria-hidden="true"
    />
  );
}

export default memo(Logo3DStage);
