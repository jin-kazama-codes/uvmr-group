import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * Full-bleed Three.js volumetric 3D background wave & particle field for the Hero section.
 * Theme-aware across light and dark modes, pointer-reactive, and reduced-motion safe.
 */
export const HeroThreeField: React.FC = () => {
  const { resolvedTheme } = useTheme();
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const isDark = resolvedTheme === 'dark';
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || 700;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 120);
    camera.position.set(0, 4.2, 13.5);
    camera.lookAt(0, 0.5, 0);

    // 1. Undulating 3D Lattice Ribbon Geometry
    const cols = 48;
    const rows = 28;
    const planeGeo = new THREE.PlaneGeometry(34, 20, cols, rows);
    planeGeo.rotateX(-Math.PI / 2.35);

    const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
    const origY = new Float32Array(posAttr.count);
    const colors = new Float32Array(posAttr.count * 3);

    const deepSlate = new THREE.Color(isDark ? 0x1e293b : 0x64748b);
    const sapphire = new THREE.Color(isDark ? 0x3b82f6 : 0x1e3a8a);
    const subtleEmerald = new THREE.Color(isDark ? 0x22c58b : 0x059669);

    for (let i = 0; i < posAttr.count; i++) {
      origY[i] = posAttr.getY(i);
      const x = posAttr.getX(i);
      const mix = (x + 17) / 34;
      const c =
        mix < 0.55
          ? deepSlate.clone().lerp(sapphire, mix / 0.55)
          : sapphire.clone().lerp(subtleEmerald, (mix - 0.55) / 0.45);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    planeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const wireMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      wireframe: true,
      transparent: true,
      opacity: isDark ? 0.14 : 0.1,
    });
    const waveMesh = new THREE.Mesh(planeGeo, wireMat);
    waveMesh.position.set(0, -1.6, -2);
    scene.add(waveMesh);

    // 2. Refined Points Overlay on Lattice Vertices
    const ptsMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: isDark ? 0.42 : 0.3,
    });
    const ptsMesh = new THREE.Points(planeGeo, ptsMat);
    ptsMesh.position.copy(waveMesh.position);
    scene.add(ptsMesh);

    let mouseX = 0;
    let mouseY = 0;
    const onMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 1.4;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.8;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || 700;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const clock = new THREE.Clock();
    let raf = 0;

    const animate = () => {
      const t = clock.getElapsedTime();

      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const wave =
          Math.sin(x * 0.34 + t * 0.7) * 0.65 +
          Math.cos(z * 0.42 + t * 0.55) * 0.45;
        posAttr.setY(i, origY[i] + wave);
      }
      posAttr.needsUpdate = true;

      camera.position.x += (mouseX - camera.position.x) * 0.04;
      camera.position.y += (4.2 - mouseY - camera.position.y) * 0.04;
      camera.lookAt(0, 0.3, -1);

      renderer.render(scene, camera);

      if (!reduced) {
        raf = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      planeGeo.dispose();
      wireMat.dispose();
      ptsMat.dispose();
      renderer.dispose();
    };
  }, [resolvedTheme]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden opacity-90"
    />
  );
};
