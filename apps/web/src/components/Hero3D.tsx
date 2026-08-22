"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Lightweight WebGL hero: a slowly rotating cluster of stylised "grocery" shapes.
 * - Respects prefers-reduced-motion (renders a single static frame).
 * - Falls back gracefully if WebGL is unavailable (parent shows gradient).
 * Upgrade path: swap for React Three Fiber + drei for a richer 3D storefront (see docs/3D.md).
 */
export default function Hero3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // WebGL detection
    try {
      const test = document.createElement("canvas");
      const gl = test.getContext("webgl") || test.getContext("experimental-webgl");
      if (!gl) return; // parent gradient remains as fallback
    } catch {
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dir = new THREE.DirectionalLight(0xffffff, 1.1);
    dir.position.set(5, 6, 7);
    scene.add(dir);

    // A group of colourful shapes = "basket of goods"
    const group = new THREE.Group();
    const palette = [0x10b981, 0x34d399, 0xf59e0b, 0xef4444, 0x3b82f6, 0xa855f7];
    const geoms = [
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.SphereGeometry(0.65, 32, 32),
      new THREE.CylinderGeometry(0.5, 0.5, 1.2, 24),
      new THREE.IcosahedronGeometry(0.7, 0),
    ];

    for (let i = 0; i < 9; i++) {
      const geo = geoms[i % geoms.length];
      const mat = new THREE.MeshStandardMaterial({
        color: palette[i % palette.length],
        roughness: 0.35,
        metalness: 0.1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / 9) * Math.PI * 2;
      const radius = 2.6;
      mesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.6, (Math.random() - 0.5) * 2);
      mesh.rotation.set(Math.random(), Math.random(), Math.random());
      mesh.userData.spin = 0.003 + Math.random() * 0.006;
      group.add(mesh);
    }
    scene.add(group);

    let frameId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      group.rotation.y += 0.0035;
      group.rotation.x = Math.sin(clock.getElapsedTime() * 0.3) * 0.12;
      group.children.forEach((c) => {
        c.rotation.x += (c.userData.spin as number) || 0.004;
        c.rotation.y += (c.userData.spin as number) || 0.004;
      });
      renderer.render(scene, camera);
    };

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      renderFrame();
    };

    if (reduceMotion) {
      renderer.render(scene, camera); // single static frame
    } else {
      animate();
    }

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      geoms.forEach((g) => g.dispose());
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />;
}
