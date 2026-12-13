import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Interactive 3D Layered Precision Ring Assembly
 * Rotates with mouse hover, changes metal finish live, and explodes into
 * separated floating layers as the user scrolls down the page.
 */
export default function ChronoAssembly3D({ finish }) {
  const mountRef = useRef(null);
  const finishRef = useRef(finish);
  const matsRef = useRef([]);

  useEffect(() => {
    finishRef.current = finish;
    matsRef.current.forEach((mat) => {
      mat.color.setHex(finish.metal);
      if (mat.emissive && mat.emissiveIntensity > 0) {
        mat.emissive.setHex(finish.metal);
      }
    });
  }, [finish]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.2, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Procedural studio environment so high-metalness gold/platinum actually reflects light!
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const assembly = new THREE.Group();
    const getBaseX = () => (window.innerWidth > 900 ? 1.8 : 0);
    assembly.position.set(getBaseX(), 0, 0);
    scene.add(assembly);

    const primaryMetal = new THREE.MeshStandardMaterial({
      color: finishRef.current.metal,
      metalness: 0.86,
      roughness: 0.24,
      emissive: finishRef.current.metal,
      emissiveIntensity: 0.08,
    });
    const darkMetal = new THREE.MeshStandardMaterial({
      color: 0x2c2b33,
      metalness: 0.78,
      roughness: 0.3,
    });
    const accentMetal = new THREE.MeshStandardMaterial({
      color: finishRef.current.metal,
      metalness: 0.84,
      roughness: 0.26,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    matsRef.current = [primaryMetal, accentMetal];

    // Layer 1: Outer Bezel Ring
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.14, 28, 120), primaryMetal);
    assembly.add(outerRing);

    // Layer 2: Inner Dark Chassis Ring
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.18, 24, 96), darkMetal);
    assembly.add(innerRing);

    // Layer 3: Wireframe Precision Calibration Cage
    const wireRing = new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.06, 12, 72), accentMetal);
    assembly.add(wireRing);

    // Layer 4: Core Faceted Crystal Gem
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.92, 1),
      new THREE.MeshPhysicalMaterial({
        color: 0x3b3326,
        metalness: 0.65,
        roughness: 0.14,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        emissive: 0x241a08,
        emissiveIntensity: 0.35,
      })
    );
    assembly.add(core);

    // Tick markers around outer ring
    const ticks = new THREE.Group();
    const tickGeo = new THREE.BoxGeometry(0.05, 0.24, 0.08);
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(tickGeo, primaryMetal);
      const angle = (i / 12) * Math.PI * 2;
      m.position.set(Math.cos(angle) * 2.15, Math.sin(angle) * 2.15, 0.18);
      m.rotation.z = angle + Math.PI / 2;
      ticks.add(m);
    }
    assembly.add(ticks);

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const keyLight = new THREE.PointLight(0xfff1c9, 48, 24);
    keyLight.position.set(5, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xd4af37, 36, 22);
    rimLight.position.set(-5, -3, 3);
    scene.add(rimLight);

    const backLight = new THREE.PointLight(0xffffff, 20, 20);
    backLight.position.set(0, 5, -4);
    scene.add(backLight);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollProg = 0;
    let smoothScroll = 0;

    const onMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProg = window.scrollY / max;
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      smoothScroll += (scrollProg - smoothScroll) * 0.05;

      // Explode layers along Z axis based on scroll progress!
      const explode = Math.sin(Math.min(smoothScroll * 1.4, 1) * Math.PI) * 1.65;
      outerRing.position.z = explode * 0.9;
      ticks.position.z = explode * 1.3;
      innerRing.position.z = -explode * 0.55;
      wireRing.position.z = -explode * 1.15;

      assembly.position.x = getBaseX() * (1 - smoothScroll * 1.1) + mouse.x * 0.25;
      assembly.position.y = Math.sin(t * 0.7) * 0.12 + mouse.y * 0.2;
      assembly.rotation.x = -0.25 + mouse.y * 0.35 + smoothScroll * 0.7;
      assembly.rotation.y = -0.35 + mouse.x * 0.55 + t * 0.16 + smoothScroll * 1.5;

      core.rotation.y = -t * 0.45;
      core.rotation.x = t * 0.28;
      wireRing.rotation.z = -t * 0.12;
      ticks.rotation.z = t * 0.08;

      keyLight.position.x = 4 + mouse.x * 3.5;
      keyLight.position.y = 3 + mouse.y * 3.5;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      primaryMetal.dispose();
      darkMetal.dispose();
      accentMetal.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="chrono-canvas" aria-hidden="true" />;
}
