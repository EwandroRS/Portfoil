import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { LogoPartKey } from '../data/projects';

export interface Logo3DStageProps {
  isRevealed: boolean;
  reducedMotion: boolean;
  externalHoverPart: LogoPartKey | null;
  onHoverPart: (part: LogoPartKey | null) => void;
  onSelectPart: (part: LogoPartKey) => void;
}

interface PartDefinition {
  key: LogoPartKey;
  color: string;
  points: ReadonlyArray<readonly [number, number]>;
}

const PART_DEFINITIONS: readonly PartDefinition[] = [
  {
    key: 'left',
    color: '#FAFAFA',
    points: [
      [31, 42],
      [74, 75],
      [97, 119],
      [86, 144],
    ],
  },
  {
    key: 'center',
    color: '#52525B',
    points: [
      [100, 60],
      [113, 84],
      [100, 108],
      [87, 84],
    ],
  },
  {
    key: 'right',
    color: '#9CA3AF',
    points: [
      [169, 42],
      [126, 75],
      [103, 119],
      [114, 144],
    ],
  },
];

const CAMERA_FOV = 35;
const CAMERA_Z = 6.5;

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

export default function Logo3DStage({
  isRevealed,
  reducedMotion,
  externalHoverPart,
  onHoverPart,
  onSelectPart,
}: Logo3DStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const isRevealedRef = useRef(isRevealed);
  isRevealedRef.current = isRevealed;

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const externalHoverRef = useRef(externalHoverPart);
  externalHoverRef.current = externalHoverPart;

  const onHoverPartRef = useRef(onHoverPart);
  onHoverPartRef.current = onHoverPart;

  const onSelectPartRef = useRef(onSelectPart);
  onSelectPartRef.current = onSelectPart;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      CAMERA_FOV,
      width / height,
      0.1,
      50
    );
    camera.position.set(0, 0, CAMERA_Z);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Iluminação limpa com RoomEnvironment + rim lights
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
    scene.environment = envRenderTarget.texture;
    roomEnvironment.dispose();

    const rimLightTop = new THREE.DirectionalLight('#FFFFFF', 1.4);
    rimLightTop.position.set(3, 5, 4);
    scene.add(rimLightTop);

    const rimLightBack = new THREE.DirectionalLight('#D4D4D8', 0.9);
    rimLightBack.position.set(-4, -2, -3);
    scene.add(rimLightBack);

    const logoGroup = new THREE.Group();
    scene.add(logoGroup);

    // Escala exata para alinhar 1:1 o viewBox 200x200 do SVG com o plano Z=0 da câmera
    const visibleHeight =
      2 * Math.tan((CAMERA_FOV * Math.PI) / 360) * CAMERA_Z;
    const svgToWorldScale = visibleHeight / 200;

    const extrudeDepth = 0.24;
    const disposables: Array<{ dispose: () => void }> = [];

    interface MeshEntry {
      key: LogoPartKey;
      mesh: THREE.Mesh;
      material: THREE.MeshPhysicalMaterial;
      edgeMaterial: THREE.LineBasicMaterial;
    }

    const entries: MeshEntry[] = PART_DEFINITIONS.map((def) => {
      const shape = createPartShape(def.points, svgToWorldScale);
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: extrudeDepth,
        bevelEnabled: true,
        bevelThickness: 0.032,
        bevelSize: 0.024,
        bevelSegments: 4,
        curveSegments: 8,
      });
      geometry.translate(0, 0, -extrudeDepth / 2);

      const material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(def.color),
        transparent: true,
        opacity: 0.72,
        transmission: 0.65,
        roughness: 0.18,
        metalness: 0.15,
        ior: 1.45,
        thickness: 0.8,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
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

    const interactiveMeshes = entries
      .filter((e) => e.key === 'center')
      .map((e) => e.mesh);

    // Estado de interação via Raycaster e ponteiro
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    let pointerInside = false;
    let raycastHoveredPart: LogoPartKey | null = null;
    let lastReportedHover: LogoPartKey | null = null;
    let pointerDownPart: LogoPartKey | null = null;
    let targetMouseX = 0;
    let targetMouseY = 0;

    // Giro inicial de perspectiva ao revelar o 3D
    let introSweepProgress = reducedMotionRef.current ? 1 : 0;
    let wasRevealed = isRevealedRef.current;

    const updatePointerFromEvent = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      targetMouseX = nx;
      targetMouseY = ny;
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointerInside = true;
      updatePointerFromEvent(event);
    };

    const handlePointerLeave = () => {
      pointerInside = false;
      pointerNdc.set(99, 99);
      targetMouseX = 0;
      targetMouseY = 0;
      raycastHoveredPart = null;
      renderer.domElement.style.cursor = 'default';
      if (lastReportedHover !== null) {
        lastReportedHover = null;
        onHoverPartRef.current(null);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      updatePointerFromEvent(event);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      pointerDownPart =
        hits.length > 0
          ? ((hits[0].object.userData.partKey as LogoPartKey) ?? null)
          : null;
    };

    const handlePointerUp = (event: PointerEvent) => {
      updatePointerFromEvent(event);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      const hitPart =
        hits.length > 0
          ? ((hits[0].object.userData.partKey as LogoPartKey) ?? null)
          : null;
      if (hitPart && hitPart === pointerDownPart) {
        onSelectPartRef.current(hitPart);
      }
      pointerDownPart = null;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerleave', handlePointerLeave);
    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointerup', handlePointerUp);

    // ResizeObserver para manter proporção exata em qualquer viewport
    const resizeObserver = new ResizeObserver((observerEntries) => {
      const entry = observerEntries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 1);
      const h = Math.max(entry.contentRect.height, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Controle de pausa automática (IntersectionObserver + visibilitychange)
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const rawDelta = (now - lastTime) / 1000;
      lastTime = now;
      const delta = Math.min(rawDelta, 0.05);
      elapsed += delta;

      const revealed = isRevealedRef.current;
      if (revealed && !wasRevealed) {
        wasRevealed = true;
        introSweepProgress = 0;
      }

      // Raycasting apenas quando visível e com ponteiro sobre o canvas
      if (revealed && pointerInside) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        raycastHoveredPart =
          hits.length > 0
            ? ((hits[0].object.userData.partKey as LogoPartKey) ?? null)
            : null;
      } else if (!pointerInside) {
        raycastHoveredPart = null;
      }

      if (raycastHoveredPart !== lastReportedHover) {
        lastReportedHover = raycastHoveredPart;
        onHoverPartRef.current(raycastHoveredPart);
      }

      domEl.style.cursor = raycastHoveredPart ? 'pointer' : 'default';

      const activeHover = externalHoverRef.current ?? raycastHoveredPart;
      const damp = 1 - Math.exp(-9 * delta);

      // Rotação do grupo: 0° durante intro 2D; giro inicial + idle float + parallax após revelar
      if (!revealed) {
        logoGroup.rotation.set(0, 0, 0);
        logoGroup.position.set(0, 0, 0);
      } else {
        if (introSweepProgress < 1) {
          introSweepProgress = Math.min(1, introSweepProgress + delta * 1.35);
        }
        const sweepEase = 1 - Math.pow(1 - introSweepProgress, 3);
        const sweepAngle = Math.sin(sweepEase * Math.PI) * 0.24;

        const floatY = reducedMotionRef.current
          ? 0
          : Math.sin(elapsed * 1.45) * 0.055;
        const idleRotY = reducedMotionRef.current
          ? 0.14
          : Math.sin(elapsed * 0.65) * 0.1 + 0.12;
        const idleRotX = reducedMotionRef.current
          ? -0.06
          : Math.cos(elapsed * 0.55) * 0.04 - 0.05;

        const targetRotY = idleRotY + sweepAngle + targetMouseX * 0.28;
        const targetRotX = idleRotX - targetMouseY * 0.2;

        logoGroup.rotation.y += (targetRotY - logoGroup.rotation.y) * damp;
        logoGroup.rotation.x += (targetRotX - logoGroup.rotation.x) * damp;
        logoGroup.position.y += (floatY - logoGroup.position.y) * damp;
      }

      // Destaque individual por peça no eixo Z e opacidade
      for (const entry of entries) {
        let targetZ = 0;
        let targetOpacity = 0.72;
        let targetEdgeOpacity = 0.26;

        if (activeHover) {
          if (entry.key === activeHover) {
            targetZ = 0.26;
            targetOpacity = 0.92;
            targetEdgeOpacity = 0.58;
          } else {
            targetZ = -0.1;
            targetOpacity = 0.48;
            targetEdgeOpacity = 0.14;
          }
        }

        entry.mesh.position.z += (targetZ - entry.mesh.position.z) * damp;
        entry.material.opacity += (targetOpacity - entry.material.opacity) * damp;
        entry.edgeMaterial.opacity +=
          (targetEdgeOpacity - entry.edgeMaterial.opacity) * damp;
      }

      renderer.render(scene, camera);

      if (isInViewport && isTabVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (rafId === 0 && isInViewport && isTabVisible) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (observerEntries) => {
        isInViewport = observerEntries[0]?.isIntersecting ?? true;
        if (isInViewport) {
          startLoop();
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
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerleave', handlePointerLeave);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      domEl.removeEventListener('pointerup', handlePointerUp);

      for (const item of disposables) {
        item.dispose();
      }
      envRenderTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y select-none"
      aria-label="Logo 3D interativa EWANDRO"
    />
  );
}
