import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Globe2, Pause, Play, Radio } from 'lucide-react';
import { useTheme } from '../../theme/ThemeProvider';
import { cn } from '../../utils/format';

export interface MarketHub {
  id: string;
  city: string;
  region: string;
  lat: number;
  lon: number;
  activeReports: number;
  highlightSector: string;
}

const MARKET_HUBS: MarketHub[] = [
  { id: 'nyc', city: 'New York', region: 'North America', lat: 40.71, lon: -74.01, activeReports: 1240, highlightSector: 'Technology & BFSI' },
  { id: 'lon', city: 'London', region: 'Europe', lat: 51.51, lon: -0.13, activeReports: 980, highlightSector: 'BFSI & Aerospace' },
  { id: 'dxb', city: 'Dubai', region: 'Middle East & Africa', lat: 25.2, lon: 55.27, activeReports: 520, highlightSector: 'Energy & Logistics' },
  { id: 'bom', city: 'Mumbai / Delhi NCR', region: 'India', lat: 19.08, lon: 72.88, activeReports: 1180, highlightSector: 'Logistics & Manufacturing' },
  { id: 'sin', city: 'Singapore', region: 'Asia-Pacific', lat: 1.35, lon: 103.82, activeReports: 890, highlightSector: 'Electronics & Trade' },
];

const ARC_PAIRS: [string, string][] = [
  ['nyc', 'lon'],
  ['lon', 'dxb'],
  ['dxb', 'bom'],
  ['bom', 'sin'],
];

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function createSoftGlowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.75)');
  grad.addColorStop(0.65, 'rgba(255,255,255,0.18)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const FRESNEL_VERTEX = `
varying vec3 vNormalW;
varying vec3 vViewDir;
varying vec3 vLocalPos;
void main() {
  vLocalPos = position;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const FRESNEL_FRAGMENT = `
uniform vec3 uCoreColor;
uniform vec3 uRimColorA;
uniform vec3 uRimColorB;
uniform float uTime;
uniform float uOpacityScale;
uniform float uBaseAlpha;
uniform float uFresnelPow;
varying vec3 vNormalW;
varying vec3 vViewDir;
varying vec3 vLocalPos;
void main() {
  float ndotv = clamp(dot(normalize(vNormalW), normalize(vViewDir)), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, uFresnelPow);
  float scan = 0.5 + 0.5 * sin(vLocalPos.y * 9.0 - uTime * 1.4);
  vec3 rim = mix(uRimColorA, uRimColorB, 0.5 + 0.45 * sin(vLocalPos.x * 1.9 + uTime * 0.65));
  vec3 color = mix(uCoreColor, rim, clamp(fresnel * 0.95 + scan * 0.06, 0.0, 1.0));
  float alpha = clamp((uBaseAlpha + fresnel * (1.0 - uBaseAlpha)) * uOpacityScale, 0.0, 0.96);
  gl_FragColor = vec4(color, alpha);
}
`;

export const IntelligenceGlobe: React.FC<{
  onSelectHub?: (hub: MarketHub) => void;
  className?: string;
}> = ({ onSelectHub, className }) => {
  const { resolvedTheme } = useTheme();
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedHub, setSelectedHub] = useState<MarketHub>(MARKET_HUBS[3]);
  const [paused, setPaused] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const pausedRef = useRef(paused);
  pausedRef.current = paused || reducedMotion;
  const selectedHubIdRef = useRef(selectedHub.id);
  selectedHubIdRef.current = selectedHub.id;

  useEffect(() => {
    if (webglFailed) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const isDark = resolvedTheme === 'dark';
    const width = container.clientWidth || 480;
    const height = container.clientHeight || 480;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.12, 7.1);

    const nexusRoot = new THREE.Group();
    scene.add(nexusRoot);

    const coreGroup = new THREE.Group();
    coreGroup.rotation.y = -2.05;
    coreGroup.rotation.x = 0.24;
    nexusRoot.add(coreGroup);

    const R = 1.62;
    const disposables: { dispose: () => void }[] = [];
    const glowTex = createSoftGlowTexture();
    if (glowTex) disposables.push(glowTex);

    // 1. Holographic Volumetric Fresnel Shader Sphere (Crisp Architectural Navy in Light / Platinum Sapphire in Dark)
    const fresnelGeo = new THREE.SphereGeometry(R, 64, 64);
    const fresnelUniforms = {
      uCoreColor: { value: new THREE.Color(isDark ? 0x040b18 : 0xffffff) },
      uRimColorA: { value: new THREE.Color(isDark ? 0x94a3b8 : 0x0a244d) },
      uRimColorB: { value: new THREE.Color(isDark ? 0x60a5fa : 0x475569) },
      uTime: { value: 0 },
      uOpacityScale: { value: isDark ? 0.85 : 0.46 },
      uBaseAlpha: { value: isDark ? 0.14 : 0.02 },
      uFresnelPow: { value: isDark ? 2.2 : 3.5 },
    };
    const fresnelMat = new THREE.ShaderMaterial({
      uniforms: fresnelUniforms,
      vertexShader: FRESNEL_VERTEX,
      fragmentShader: FRESNEL_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    coreGroup.add(new THREE.Mesh(fresnelGeo, fresnelMat));
    disposables.push(fresnelGeo, fresnelMat);

    // 2. Crisp Geodesic Faceted Lattice Shell
    const icoOuterGeo = new THREE.IcosahedronGeometry(R * 1.015, 2);
    const icoEdgesGeo = new THREE.EdgesGeometry(icoOuterGeo);
    const icoEdgesMat = new THREE.LineBasicMaterial({
      color: isDark ? 0x64748b : 0x334155,
      transparent: true,
      opacity: isDark ? 0.28 : 0.22,
    });
    const geodesicShell = new THREE.LineSegments(icoEdgesGeo, icoEdgesMat);
    coreGroup.add(geodesicShell);
    disposables.push(icoOuterGeo, icoEdgesGeo, icoEdgesMat);

    // 3. Counter-Rotating Inner Quantum Crystal Core
    const innerGeo = new THREE.IcosahedronGeometry(R * 0.58, 1);
    const innerEdgesGeo = new THREE.EdgesGeometry(innerGeo);
    const innerMat = new THREE.LineBasicMaterial({
      color: isDark ? 0xcbd5e1 : 0x0f172a,
      transparent: true,
      opacity: isDark ? 0.42 : 0.38,
    });
    const innerCrystal = new THREE.LineSegments(innerEdgesGeo, innerMat);
    coreGroup.add(innerCrystal);

    const innerSolidMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x0b162c : 0x1e293b,
      transparent: true,
      opacity: isDark ? 0.52 : 0.14,
      wireframe: false,
    });
    const innerSolid = new THREE.Mesh(innerGeo, innerSolidMat);
    coreGroup.add(innerSolid);
    disposables.push(innerGeo, innerEdgesGeo, innerMat, innerSolidMat);

    // 4. Three Inclined Gyroscopic Orbital Telemetry Rings + Single Subtle Satellite
    const gyroRings: {
      pivot: THREE.Group;
      sat: THREE.Mesh | null;
      radius: number;
      speed: number;
      axisSpin: { x: number; y: number; z: number };
      angle: number;
    }[] = [];

    const ringSpecs = [
      {
        radius: R * 1.32,
        tilt: new THREE.Euler(0.95, 0.25, 0.35),
        color: isDark ? 0x94a3b8 : 0x334155,
        satColor: isDark ? 0xf8fafc : 0x0f172a,
        opacity: isDark ? 0.34 : 0.28,
        speed: 0.46,
        axisSpin: { x: 0.04, y: 0.12, z: -0.05 },
      },
      {
        radius: R * 1.44,
        tilt: new THREE.Euler(-0.78, 0.48, -0.52),
        color: isDark ? 0x60a5fa : 0x1e3a8a,
        satColor: isDark ? 0x22c58b : 0x059669,
        opacity: isDark ? 0.32 : 0.26,
        speed: -0.34,
        axisSpin: { x: -0.06, y: -0.09, z: 0.04 },
      },
      {
        radius: R * 1.56,
        tilt: new THREE.Euler(0.38, -0.62, 1.15),
        color: isDark ? 0xef4456 : 0xc81e32,
        satColor: isDark ? 0xef4456 : 0xc81e32,
        opacity: isDark ? 0.28 : 0.24,
        speed: 0.28,
        axisSpin: { x: 0.05, y: 0.07, z: 0.08 },
      },
    ];

    const satGeo = new THREE.SphereGeometry(0.036, 14, 14);
    disposables.push(satGeo);

    ringSpecs.forEach((spec, idx) => {
      const pivot = new THREE.Group();
      pivot.rotation.copy(spec.tilt);
      nexusRoot.add(pivot);

      const torusGeo = new THREE.TorusGeometry(spec.radius, 0.0085, 10, 140);
      const torusMat = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
      });
      pivot.add(new THREE.Mesh(torusGeo, torusMat));

      // Keep only a single understated orbital satellite on the outer ring
      let sat: THREE.Mesh | null = null;
      if (idx === 2) {
        const satMat = new THREE.MeshBasicMaterial({ color: spec.satColor });
        sat = new THREE.Mesh(satGeo, satMat);
        sat.position.set(spec.radius, 0, 0);
        pivot.add(sat);
        disposables.push(satMat);
      }

      gyroRings.push({
        pivot,
        sat,
        radius: spec.radius,
        speed: spec.speed,
        axisSpin: spec.axisSpin,
        angle: idx * 2.1,
      });
      disposables.push(torusGeo, torusMat);
    });

    // 5. Flush Market Hub Micro-Beacons (no protruding pins; single active pulse ring)
    const hubMeshes: { mesh: THREE.Mesh; ring: THREE.Mesh; hub: MarketHub; phase: number }[] = [];
    const nodeGeo = new THREE.SphereGeometry(0.034, 16, 16);
    const ringGeo = new THREE.RingGeometry(0.052, 0.068, 28);
    disposables.push(nodeGeo, ringGeo);

    MARKET_HUBS.forEach((hub, idx) => {
      const surfPos = latLonToVec3(hub.lat, hub.lon, R * 1.022);

      const nodeMat = new THREE.MeshBasicMaterial({
        color: isDark ? 0xef4456 : 0xc81e32,
      });
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.copy(surfPos);
      node.userData = { hub };
      coreGroup.add(node);

      const rMat = new THREE.MeshBasicMaterial({
        color: isDark ? 0x22c58b : 0x059669,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, rMat);
      ring.position.copy(surfPos);
      ring.lookAt(surfPos.clone().multiplyScalar(2));
      coreGroup.add(ring);

      hubMeshes.push({ mesh: node, ring, hub, phase: idx * 0.65 });
      disposables.push(nodeMat, rMat);
    });

    // 6. Clean 3D Tube Arcs Connecting Hubs + Subtle Photon Pulses
    const pulseDots: { curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; t: number; speed: number }[] = [];
    const pulseDotGeo = new THREE.SphereGeometry(0.022, 10, 10);
    disposables.push(pulseDotGeo);

    ARC_PAIRS.forEach(([fromId, toId], idx) => {
      const fromHub = MARKET_HUBS.find((h) => h.id === fromId);
      const toHub = MARKET_HUBS.find((h) => h.id === toId);
      if (!fromHub || !toHub) return;

      const start = latLonToVec3(fromHub.lat, fromHub.lon, R * 1.025);
      const end = latLonToVec3(toHub.lat, toHub.lon, R * 1.025);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const dist = start.distanceTo(end);
      mid.normalize().multiplyScalar(R * (1.14 + dist * 0.14));

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.0065, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? (isDark ? 0x94a3b8 : 0x475569) : isDark ? 0x60a5fa : 0x1e3a8a,
        transparent: true,
        opacity: isDark ? 0.34 : 0.28,
      });
      coreGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      const pMat = new THREE.MeshBasicMaterial({
        color: isDark ? 0xe2e8f0 : 0xc81e32,
      });
      const pMesh = new THREE.Mesh(pulseDotGeo, pMat);
      coreGroup.add(pMesh);
      pulseDots.push({ curve, mesh: pMesh, t: (idx * 0.25) % 1, speed: 0.18 + (idx % 2) * 0.04 });
      disposables.push(tubeGeo, tubeMat, pMat);
    });

    // 7. Restraint Ambient Bokeh Halo Field
    const moteCount = 44;
    const motePositions = new Float32Array(moteCount * 3);
    const moteColors = new Float32Array(moteCount * 3);
    const palette = isDark
      ? [new THREE.Color(0xe2e8f0), new THREE.Color(0x60a5fa), new THREE.Color(0x94a3b8)]
      : [new THREE.Color(0x334155), new THREE.Color(0x1e3a8a), new THREE.Color(0x64748b)];

    for (let i = 0; i < moteCount; i++) {
      const rOrbit = R * (1.28 + Math.random() * 0.58);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      motePositions[i * 3] = rOrbit * Math.sin(phi) * Math.cos(theta);
      motePositions[i * 3 + 1] = rOrbit * Math.cos(phi);
      motePositions[i * 3 + 2] = rOrbit * Math.sin(phi) * Math.sin(theta);
      const c = palette[i % palette.length];
      moteColors[i * 3] = c.r;
      moteColors[i * 3 + 1] = c.g;
      moteColors[i * 3 + 2] = c.b;
    }

    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    moteGeo.setAttribute('color', new THREE.BufferAttribute(moteColors, 3));
    const moteMat = new THREE.PointsMaterial({
      size: 0.095,
      map: glowTex ?? undefined,
      vertexColors: true,
      transparent: true,
      opacity: isDark ? 0.52 : 0.4,
      depthWrite: false,
      blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    const moteField = new THREE.Points(moteGeo, moteMat);
    nexusRoot.add(moteField);
    disposables.push(moteGeo, moteMat);

    // Pointer Interaction (magnetic parallax tilt + drag rotate + click/hover raycast)
    let isDragging = false;
    let prevPointer = { x: 0, y: 0 };
    const hoverTarget = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const domEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevPointer = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = domEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      hoverTarget.x = Math.max(-0.22, Math.min(0.22, pointerNdc.y * 0.16));
      hoverTarget.y = Math.max(-0.26, Math.min(0.26, pointerNdc.x * 0.2));

      if (isDragging) {
        const dx = e.clientX - prevPointer.x;
        const dy = e.clientY - prevPointer.y;
        coreGroup.rotation.y += dx * 0.007;
        coreGroup.rotation.x = Math.max(-0.85, Math.min(0.85, coreGroup.rotation.x + dy * 0.005));
        prevPointer = { x: e.clientX, y: e.clientY };
      } else {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hubMeshes.map((h) => h.mesh));
        if (hits.length > 0) {
          const hitHub = hits[0].object.userData.hub as MarketHub | undefined;
          if (hitHub) {
            domEl.style.cursor = 'pointer';
            setSelectedHub(hitHub);
          }
        } else {
          domEl.style.cursor = 'grab';
        }
      }
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onClick = (e: MouseEvent) => {
      const rect = domEl.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hubMeshes.map((h) => h.mesh));
      if (hits.length > 0) {
        const hitHub = hits[0].object.userData.hub as MarketHub | undefined;
        if (hitHub) {
          setSelectedHub(hitHub);
          onSelectHub?.(hitHub);
        }
      }
    };

    domEl.style.cursor = 'grab';
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('click', onClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      fresnelUniforms.uTime.value = elapsed;

      if (!pausedRef.current) {
        if (!isDragging) {
          coreGroup.rotation.y += delta * 0.18;
        }
        innerCrystal.rotation.y -= delta * 0.34;
        innerCrystal.rotation.x += delta * 0.14;
        innerSolid.rotation.copy(innerCrystal.rotation);
        geodesicShell.rotation.y += delta * 0.05;
        moteField.rotation.y -= delta * 0.04;
        moteField.rotation.z += delta * 0.02;

        gyroRings.forEach((gr) => {
          gr.angle += delta * gr.speed;
          if (gr.sat) {
            gr.sat.position.set(Math.cos(gr.angle) * gr.radius, Math.sin(gr.angle) * gr.radius, 0);
          }
          gr.pivot.rotation.x += delta * gr.axisSpin.x;
          gr.pivot.rotation.y += delta * gr.axisSpin.y;
        });

        pulseDots.forEach((dot) => {
          dot.t = (dot.t + delta * dot.speed) % 1;
          dot.mesh.position.copy(dot.curve.getPointAt(dot.t));
        });
      }

      // Smooth pointer tilt response
      nexusRoot.rotation.x += (hoverTarget.x - nexusRoot.rotation.x) * 0.06;
      nexusRoot.rotation.y += (hoverTarget.y - nexusRoot.rotation.y) * 0.06;

      hubMeshes.forEach(({ mesh, ring, hub, phase }) => {
        const isCurrent = selectedHubIdRef.current === hub.id;
        mesh.scale.setScalar(isCurrent ? 1.25 : 0.85);
        if (!isCurrent) {
          (ring.material as THREE.MeshBasicMaterial).opacity = 0;
        } else if (pausedRef.current) {
          ring.scale.setScalar(1.2);
          (ring.material as THREE.MeshBasicMaterial).opacity = 0.65;
        } else {
          const cycle = (elapsed * 1.1 + phase) % 1;
          ring.scale.setScalar(1 + cycle * 1.75);
          (ring.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.85;
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('click', onClick);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [resolvedTheme, webglFailed, onSelectHub]);

  return (
    <div className={cn('relative flex flex-col items-center justify-center', className)}>
      {!webglFailed ? (
        <div
          ref={mountRef}
          className="w-full max-w-[490px] aspect-square mx-auto select-none touch-none"
          aria-label="Interactive 3D holographic orbital intelligence core"
        />
      ) : (
        <div className="w-full max-w-[440px] aspect-square rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
          <Globe2 className="w-24 h-24 text-[var(--accent-cyan)] opacity-80 mb-3" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">Global Intelligence Nexus</p>
          <p className="text-xs text-[var(--text-muted)] mt-1">Select a regional hub below to inspect active sector coverage</p>
          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            {MARKET_HUBS.slice(0, 6).map((hub) => (
              <button
                key={hub.id}
                type="button"
                onClick={() => {
                  setSelectedHub(hub);
                  onSelectHub?.(hub);
                }}
                className={cn(
                  'px-2.5 py-1 rounded-full text-[0.7rem] font-medium border transition-colors',
                  selectedHub.id === hub.id
                    ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                )}
              >
                {hub.city}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sleek Liquid Glass Telemetry Capsule */}
      <div className="w-full max-w-[420px] -mt-3 flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-full uvmr-liquid-glass shadow-[var(--shadow-md)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[var(--accent-emerald)] shadow-[0_0_8px_var(--accent-emerald)] shrink-0 animate-pulse" />
          <div className="min-w-0 flex items-center gap-2 text-xs truncate">
            <span className="font-semibold text-[var(--text-primary)] truncate">{selectedHub.city}</span>
            <span className="hidden sm:inline text-[0.68rem] font-mono-telemetry text-[var(--text-muted)] truncate">
              · {selectedHub.highlightSector}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              const idx = MARKET_HUBS.findIndex((h) => h.id === selectedHub.id);
              const next = MARKET_HUBS[(idx + 1) % MARKET_HUBS.length];
              setSelectedHub(next);
              onSelectHub?.(next);
            }}
            aria-label="Cycle regional market hub"
            title="Cycle regional market hub"
            className="px-2.5 py-1 rounded-full text-[0.68rem] font-semibold border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-amber)] inline-flex items-center gap-1 transition-colors"
          >
            <Radio className="w-3 h-3 text-[var(--accent-crimson)]" />
            <span>{selectedHub.activeReports.toLocaleString()}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume orbital animation' : 'Pause orbital animation'}
            title={paused ? 'Resume orbital animation' : 'Pause orbital animation'}
            className="w-7 h-7 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-emerald)] inline-flex items-center justify-center transition-colors"
          >
            {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          </button>
        </div>
      </div>
    </div>
  );
};
