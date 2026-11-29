import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface RealVault3DSceneProps {
  scrollProgress: number; // 0.0 to 1.0 (smoothly scrubbed)
  isUnlocked?: boolean;
  isMuted?: boolean;
}

export const RealVault3DScene: React.FC<RealVault3DSceneProps> = ({
  scrollProgress,
  isUnlocked = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // References for live animation loop
  const scrollRef = useRef<number>(0);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const animFrameId = useRef<number>(0);

  // Keep scrollRef updated with latest prop
  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050711, 0.038);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 0, 10.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    // 2. Realistic Studio & Cosmic Lighting
    const ambientLight = new THREE.AmbientLight(0x081026, 2.0);
    scene.add(ambientLight);

    // Key Light: High-intensity crisp celestial blue-white
    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 3.6);
    keyLight.position.set(6, 10, 8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    // Gold & Amber Core Rim Light
    const goldRimLight = new THREE.PointLight(0xf59e0b, 5.5, 20);
    goldRimLight.position.set(-4, 3, -1);
    scene.add(goldRimLight);

    // Cyan Quantum Core Pulse Light
    const quantumCoreLight = new THREE.PointLight(0x06b6d4, 6.0, 18);
    quantumCoreLight.position.set(0, 0.2, -3.2);
    scene.add(quantumCoreLight);

    // Violet Cosmic Nebula Accent Light
    const violetLight = new THREE.PointLight(0xa855f7, 4.5, 16);
    violetLight.position.set(3, -4, 2);
    scene.add(violetLight);

    // Interactive mouse-tracking light
    const mouseLight = new THREE.PointLight(0x38bdf8, 2.0, 12);
    mouseLight.position.set(0, 0, 6);
    scene.add(mouseLight);

    // 3. Materials Library (PBR Metalness, Translucency, Roughness)
    const carbonCompositeMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.94,
      roughness: 0.24,
    });

    const brushedTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.90,
      roughness: 0.18,
    });

    const orbitalGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffd13b,
      metalness: 0.97,
      roughness: 0.12,
      emissive: 0x5a3e00,
      emissiveIntensity: 0.25,
    });

    const polishedChromeMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.99,
      roughness: 0.06,
    });

    const quantumCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.6,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.85,
      transparent: true,
      opacity: 0.92,
      ior: 1.6,
    });

    const wireframeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });

    const auroraShieldMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });

    // 4. Procedural Quantum Rupee (₹) Holographic Coin Texture
    const createOrbitalRupeeTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Deep Space Obsidian & Gold Radial Gradient
        const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
        grad.addColorStop(0, '#ffd700');
        grad.addColorStop(0.55, '#d4af37');
        grad.addColorStop(0.85, '#784d00');
        grad.addColorStop(1, '#1e1605');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);

        // Concentric Orbital Orbit Lines
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(256, 256, 242, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 3;
        ctx.strokeStyle = '#fff176';
        ctx.beginPath();
        ctx.arc(256, 256, 226, 0, Math.PI * 2);
        ctx.stroke();

        // Perimeter Quantum Telemetry Nodes
        for (let i = 0; i < 36; i++) {
          const angle = (i / 36) * Math.PI * 2;
          const x1 = 256 + Math.cos(angle) * 226;
          const y1 = 256 + Math.sin(angle) * 226;
          const x2 = 256 + Math.cos(angle) * 238;
          const y2 = 256 + Math.sin(angle) * 238;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        // Embossed ₹ Indian Rupee Symbol with Quantum Glow
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#2a1a00';
        ctx.font = '900 240px "JetBrains Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('₹', 256, 260);

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fffde7';
        ctx.fillText('₹', 253, 256);

        // Micro-engraving
        ctx.fillStyle = '#ffd54f';
        ctx.font = 'bold 22px monospace';
        ctx.fillText('AETHER // ORBITAL CURRENCY', 256, 420);
      }
      return new THREE.CanvasTexture(canvas);
    };

    const rupeeTexture = createOrbitalRupeeTexture();
    const coinFaceMat = new THREE.MeshStandardMaterial({
      map: rupeeTexture,
      metalness: 0.95,
      roughness: 0.14,
    });
    const coinMaterials = [brushedTitaniumMat, coinFaceMat, coinFaceMat];

    // 5. Build 3D Gyroscopic Quantum Bulkhead (Stage 1 & 2)
    const gyroAssembly = new THREE.Group();
    scene.add(gyroAssembly);

    // Outer Station Bulkhead Ring (Composite Hull)
    const outerHullGeo = new THREE.TorusGeometry(3.7, 0.42, 28, 64);
    const outerHullMesh = new THREE.Mesh(outerHullGeo, carbonCompositeMat);
    gyroAssembly.add(outerHullMesh);

    // Station Docking Nodes
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const nodeGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.35, 16);
      nodeGeo.rotateX(Math.PI / 2);
      const nodeMesh = new THREE.Mesh(nodeGeo, polishedChromeMat);
      nodeMesh.position.set(Math.cos(angle) * 3.7, Math.sin(angle) * 3.7, 0.4);
      gyroAssembly.add(nodeMesh);

      // Cyan node beacon light
      const beaconGeo = new THREE.SphereGeometry(0.06, 12, 12);
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
      beaconMesh.position.set(Math.cos(angle) * 3.7, Math.sin(angle) * 3.7, 0.58);
      gyroAssembly.add(beaconMesh);
    }

    // Concentric Gyroscopic Gimbal Rings:
    // Ring A (Outer Titanium Gimbal)
    const gimbalRingAGeo = new THREE.TorusGeometry(3.1, 0.16, 20, 64);
    const gimbalRingA = new THREE.Mesh(gimbalRingAGeo, brushedTitaniumMat);
    gyroAssembly.add(gimbalRingA);

    // Ring B (Middle 24K Gold Gimbal, angled 45°)
    const gimbalRingBGeo = new THREE.TorusGeometry(2.5, 0.14, 20, 64);
    const gimbalRingB = new THREE.Mesh(gimbalRingBGeo, orbitalGoldMat);
    gimbalRingB.rotation.x = Math.PI / 4;
    gyroAssembly.add(gimbalRingB);

    // Ring C (Inner Chrome Gimbal with magnetic lock pins)
    const gimbalRingCGeo = new THREE.TorusGeometry(1.9, 0.12, 20, 64);
    const gimbalRingC = new THREE.Mesh(gimbalRingCGeo, polishedChromeMat);
    gimbalRingC.rotation.y = Math.PI / 3;
    gyroAssembly.add(gimbalRingC);

    // 6-Blade Mechanical Iris Aperture (Slides open on scroll)
    const irisGroup = new THREE.Group();
    gyroAssembly.add(irisGroup);

    const irisPetalGeo = new THREE.CylinderGeometry(1.6, 1.6, 0.12, 32, 1, false, 0, Math.PI / 3.2);
    irisPetalGeo.rotateX(Math.PI / 2);
    const irisPetalMeshes: THREE.Mesh[] = [];

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(irisPetalGeo, carbonCompositeMat);
      petal.position.set(Math.cos(angle) * 0.9, Math.sin(angle) * 0.9, 0.1);
      petal.rotation.z = angle;
      irisGroup.add(petal);
      irisPetalMeshes.push(petal);
    }

    // 8 Radial Magnetic Lock Pins that retract
    const lockPinMeshes: THREE.Mesh[] = [];
    const lockPinAngles: number[] = [];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const pinGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.75, 16);
      pinGeo.rotateZ(Math.PI / 2);
      const pin = new THREE.Mesh(pinGeo, polishedChromeMat);
      pin.position.set(Math.cos(angle) * 3.3, Math.sin(angle) * 3.3, 0);
      pin.rotation.z = angle;
      gyroAssembly.add(pin);
      lockPinMeshes.push(pin);
      lockPinAngles.push(angle);
    }

    // Holographic Quantum Iris Center Beacon (Pulsing core in center of iris)
    const irisBeaconGeo = new THREE.SphereGeometry(0.38, 24, 24);
    const irisBeaconMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.8,
      roughness: 0.1,
      metalness: 0.5,
    });
    const irisBeacon = new THREE.Mesh(irisBeaconGeo, irisBeaconMat);
    irisBeacon.position.set(0, 0, 0.2);
    gyroAssembly.add(irisBeacon);

    // 6. Build Inner Zero-G Treasury Chamber (Stage 3)
    const zeroGTreasury = new THREE.Group();
    zeroGTreasury.position.set(0, 0, -3.4);
    scene.add(zeroGTreasury);

    // Floating Quantum Prism Core (Icosahedron in zero-gravity)
    const quantumCoreGeo = new THREE.IcosahedronGeometry(0.9, 1);
    const quantumCore = new THREE.Mesh(quantumCoreGeo, quantumCrystalMat);
    zeroGTreasury.add(quantumCore);

    const quantumWireframe = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), wireframeMat);
    zeroGTreasury.add(quantumWireframe);

    // Floating Stacks of Beveled 24K Gold Bullion in Zero Gravity
    const goldBarGeo = new THREE.BoxGeometry(0.85, 0.22, 0.42);
    const goldBars: THREE.Mesh[] = [];

    const goldBarPositions = [
      { x: -1.2, y: -0.6, z: 0.4, rot: [0.2, 0.4, 0.1] },
      { x: -0.8, y: -0.8, z: 0.1, rot: [0.1, 0.8, -0.2] },
      { x: 0.8, y: -0.7, z: 0.3, rot: [-0.3, 0.3, 0.4] },
      { x: 1.2, y: -0.4, z: -0.2, rot: [0.4, -0.5, 0.2] },
      { x: -0.3, y: -1.1, z: 0.2, rot: [0.0, 0.2, 0.1] },
      { x: 0.4, y: -1.0, z: -0.4, rot: [0.2, -0.3, -0.1] },
      { x: -1.0, y: 0.8, z: -0.3, rot: [0.3, 0.1, -0.4] },
      { x: 0.9, y: 0.9, z: 0.1, rot: [-0.2, 0.6, 0.2] },
    ];

    goldBarPositions.forEach((pos) => {
      const bar = new THREE.Mesh(goldBarGeo, orbitalGoldMat);
      bar.position.set(pos.x, pos.y, pos.z);
      bar.rotation.set(pos.rot[0], pos.rot[1], pos.rot[2]);
      bar.castShadow = true;
      zeroGTreasury.add(bar);
      goldBars.push(bar);
    });

    // 7. Floating 3D Indian Rupee (₹ INR) & Currency Discs Orbiting Zero-G
    const currencyCoinsGroup = new THREE.Group();
    scene.add(currencyCoinsGroup);

    const coinGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.08, 36);
    const coinMeshes: THREE.Mesh[] = [];
    const coinOrbits = [
      { radius: 2.5, speed: 0.75, yOffset: 0.5, tilt: 0.35, phase: 0 },
      { radius: 2.9, speed: -0.55, yOffset: -0.3, tilt: -0.45, phase: Math.PI / 3 },
      { radius: 2.2, speed: 0.95, yOffset: 1.0, tilt: 0.65, phase: (Math.PI * 2) / 3 },
      { radius: 3.2, speed: -0.65, yOffset: -0.8, tilt: 0.25, phase: Math.PI },
      { radius: 2.7, speed: 0.85, yOffset: 0.2, tilt: -0.55, phase: (Math.PI * 4) / 3 },
      { radius: 3.0, speed: -0.75, yOffset: 0.8, tilt: 0.45, phase: (Math.PI * 5) / 3 },
    ];

    coinOrbits.forEach((cfg) => {
      const coin = new THREE.Mesh(coinGeo, coinMaterials);
      coin.castShadow = true;
      currencyCoinsGroup.add(coin);
      coinMeshes.push(coin);
    });

    // 8. Bilateral Quantum Aurora Privacy Shield (Undulating Plane)
    const auroraGeo = new THREE.PlaneGeometry(6, 6, 24, 24);
    const auroraMesh = new THREE.Mesh(auroraGeo, auroraShieldMat);
    auroraMesh.position.set(0, 0, -2.4);
    scene.add(auroraMesh);

    // 8B. 3D Physical Metallic Credit Cards (Pop out in 3D parallax)
    const cardsGroup = new THREE.Group();
    scene.add(cardsGroup);

    const cardGeo = new THREE.BoxGeometry(2.2, 1.38, 0.04);
    const blackCardMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.92,
      roughness: 0.22,
    });
    const goldCardMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.96,
      roughness: 0.12,
    });

    const chipGeo = new THREE.PlaneGeometry(0.36, 0.28);
    const chipMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.98,
      roughness: 0.1,
    });

    // Card 1: Matte Titanium Card
    const card1 = new THREE.Mesh(cardGeo, blackCardMat);
    const chip1 = new THREE.Mesh(chipGeo, chipMat);
    chip1.position.set(-0.6, 0.2, 0.022);
    card1.add(chip1);
    card1.position.set(-3.2, 0.8, -1.0);
    card1.rotation.set(0.3, 0.6, -0.2);
    card1.castShadow = true;
    cardsGroup.add(card1);

    // Card 2: 24K Gold Mirror Card
    const card2 = new THREE.Mesh(cardGeo, goldCardMat);
    const chip2 = new THREE.Mesh(chipGeo, chipMat);
    chip2.position.set(-0.6, 0.2, 0.022);
    card2.add(chip2);
    card2.position.set(3.4, -0.6, -1.5);
    card2.rotation.set(-0.25, -0.5, 0.15);
    card2.castShadow = true;
    cardsGroup.add(card2);

    // 9. Nebula & Starlight Dust (800 celestial particles)
    const particleCount = 800;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const particleVelocities = new Float32Array(particleCount * 3);

    const palette = [
      new THREE.Color(0x38bdf8), // cyan
      new THREE.Color(0xf59e0b), // amber
      new THREE.Color(0xa855f7), // violet
      new THREE.Color(0x34d399), // emerald
    ];

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 16;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 14;

      const col = palette[Math.floor(Math.random() * palette.length)];
      particleColors[i * 3] = col.r;
      particleColors[i * 3 + 1] = col.g;
      particleColors[i * 3 + 2] = col.b;

      particleVelocities[i * 3] = (Math.random() - 0.5) * 0.002;
      particleVelocities[i * 3 + 1] = Math.random() * 0.005 + 0.002;
      particleVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.002;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // 10. Mouse interaction tracking
    const handleMouseMove = (e: MouseEvent) => {
      const normalizedX = (e.clientX / window.innerWidth) * 2 - 1;
      const normalizedY = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current.x = normalizedX;
      mouseRef.current.y = normalizedY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Handle Resize
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 11. Render Loop: Camera Flight, Gyro Rotation, Aperture Mechanics
    let currentDampedScroll = 0;
    const startTime = performance.now();

    const animate = () => {
      const time = (performance.now() - startTime) / 1000;

      // Smooth scroll lerp (frictionless damping)
      const targetScroll = Math.max(0, Math.min(1, scrollRef.current));
      currentDampedScroll += (targetScroll - currentDampedScroll) * 0.08;

      // Update Mouse Follow Light
      mouseLight.position.x = mouseRef.current.x * 4.5;
      mouseLight.position.y = mouseRef.current.y * 3.5;

      // --- ORBITAL GYROSCOPE MECHANICS ---
      // Continuous celestial rotation + scroll velocity spin
      gimbalRingA.rotation.z = time * 0.35 + currentDampedScroll * Math.PI * 2;
      gimbalRingB.rotation.y = time * 0.45 + currentDampedScroll * Math.PI * 3;
      gimbalRingC.rotation.x = time * 0.55 + currentDampedScroll * Math.PI * 4;

      // Aperture Iris Petals Retraction (Scroll 0.22 to 0.55)
      const apertureProgress = Math.max(0, Math.min(1, (currentDampedScroll - 0.22) / 0.3));
      irisPetalMeshes.forEach((petal, idx) => {
        const baseAngle = (idx / 6) * Math.PI * 2;
        const expandedRadius = THREE.MathUtils.lerp(0.9, 2.8, apertureProgress);
        petal.position.set(
          Math.cos(baseAngle) * expandedRadius,
          Math.sin(baseAngle) * expandedRadius,
          0.1
        );
        petal.rotation.z = baseAngle + apertureProgress * 0.8;
      });

      // Magnetic Lock Pins Retraction (Scroll 0.15 to 0.35)
      const lockPinProgress = Math.max(0, Math.min(1, (currentDampedScroll - 0.15) / 0.2));
      const pinRadius = THREE.MathUtils.lerp(3.3, 2.85, lockPinProgress);
      lockPinMeshes.forEach((pin, idx) => {
        const angle = lockPinAngles[idx];
        pin.position.set(Math.cos(angle) * pinRadius, Math.sin(angle) * pinRadius, 0);
      });

      // Beacon status pulse (Cyan locked -> Emerald open)
      if (currentDampedScroll >= 0.26 || isUnlocked) {
        irisBeaconMat.color.setHex(0x10b981);
        irisBeaconMat.emissive.setHex(0x10b981);
      } else {
        irisBeaconMat.color.setHex(0x06b6d4);
        irisBeaconMat.emissive.setHex(0x06b6d4);
      }
      irisBeacon.scale.setScalar(1 + Math.sin(time * 3) * 0.08);

      // --- ZERO-G TREASURY & QUANTUM CORE DYNAMICS ---
      quantumCore.rotation.x = time * 0.6;
      quantumCore.rotation.y = time * 0.8;
      quantumWireframe.rotation.x = -time * 0.4;
      quantumWireframe.rotation.y = -time * 0.5;

      // Floating gold bars gentle oscillation
      goldBars.forEach((bar, idx) => {
        bar.position.y += Math.sin(time * 1.5 + idx) * 0.0015;
        bar.rotation.y += 0.003;
        bar.rotation.z += 0.002;
      });

      // Currency Coins Orbiting in 3D physics loops
      coinOrbits.forEach((cfg, idx) => {
        const coin = coinMeshes[idx];
        const coinAngle = time * cfg.speed + cfg.phase + currentDampedScroll * 3.5;
        coin.position.x = Math.cos(coinAngle) * cfg.radius;
        coin.position.z = Math.sin(coinAngle) * cfg.radius - 3.4;
        coin.position.y = cfg.yOffset + Math.sin(time * 1.8 + idx) * 0.18;

        coin.rotation.x = time * 0.7 + cfg.tilt;
        coin.rotation.y = coinAngle;
        coin.rotation.z = Math.sin(time + idx) * 0.25;
      });

      // Bilateral Aurora Shield Wave Animation
      const posAttr = auroraGeo.attributes.position;
      const pArr = posAttr.array as Float32Array;
      for (let i = 0; i < pArr.length; i += 3) {
        const u = pArr[i];
        const v = pArr[i + 1];
        pArr[i + 2] = Math.sin(u * 1.2 + time * 2) * 0.12 + Math.cos(v * 1.4 + time * 1.8) * 0.12;
      }
      posAttr.needsUpdate = true;
      auroraShieldMat.opacity = THREE.MathUtils.lerp(0.25, 0.75, Math.min(1, currentDampedScroll * 1.5));

      // Floating oscillation & scroll reaction for 3D metallic credit cards
      card1.position.y = 0.8 + Math.sin(time * 1.6) * 0.12;
      card1.rotation.y = 0.6 + Math.sin(time * 0.8) * 0.15 + (currentDampedScroll - 0.5) * 1.2;
      card1.rotation.x = 0.3 + Math.cos(time * 0.6) * 0.08;

      card2.position.y = -0.6 + Math.cos(time * 1.4) * 0.14;
      card2.rotation.y = -0.5 + Math.cos(time * 0.7) * 0.18 - (currentDampedScroll - 0.5) * 1.4;
      card2.rotation.z = 0.15 + Math.sin(time * 0.5) * 0.08;

      // Dust particles drift in zero gravity
      const partPos = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        partPos[i * 3 + 1] += particleVelocities[i * 3 + 1];
        partPos[i * 3] += Math.sin(time * 0.4 + i) * 0.001;

        if (partPos[i * 3 + 1] > 6) {
          partPos[i * 3 + 1] = -6;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      // --- CAM SPEED & SPLINE FLIGHT PATH ---
      let camX = 0;
      let camY = 0;
      let camZ = 10.5;
      let lookX = 0;
      let lookY = 0;
      let lookZ = 0;

      if (currentDampedScroll <= 0.25) {
        // Stage 1: Hero & Bill Split Puzzle (Approaching Gyroscope & Floating Cards)
        const p = currentDampedScroll / 0.25;
        camX = THREE.MathUtils.lerp(0, 0.4, p);
        camY = THREE.MathUtils.lerp(0, 0.1, p);
        camZ = THREE.MathUtils.lerp(10.5, 8.2, p);
        lookX = 0;
        lookY = 0;
        lookZ = 0;
      } else if (currentDampedScroll <= 0.75) {
        // Stage 2: Horizontal Feature Parallax Sweep (Glide across X-axis)
        const p = (currentDampedScroll - 0.25) / 0.50; // 0.0 to 1.0 across horizontal section
        camX = THREE.MathUtils.lerp(-2.2, 2.2, p);
        camY = THREE.MathUtils.lerp(0.1, -0.2, Math.sin(p * Math.PI));
        camZ = THREE.MathUtils.lerp(7.8, 6.0, Math.sin(p * Math.PI));
        lookX = THREE.MathUtils.lerp(-0.8, 0.8, p);
        lookY = 0;
        lookZ = -1.5;
      } else {
        // Stage 3: Descent to Command Console & Instagram-Style Accounts
        const p = (currentDampedScroll - 0.75) / 0.25;
        camX = THREE.MathUtils.lerp(2.2, 0, p);
        camY = THREE.MathUtils.lerp(0, 0.45, p);
        camZ = THREE.MathUtils.lerp(6.0, 4.4, p);
        lookX = 0;
        lookY = 0.1;
        lookZ = -2.0;
      }

      // Add gentle interactive mouse parallax
      camera.position.x = camX + mouseRef.current.x * 0.35;
      camera.position.y = camY + mouseRef.current.y * 0.25;
      camera.position.z = camZ;
      camera.lookAt(lookX, lookY, lookZ);

      // Render
      renderer.render(scene, camera);
      animFrameId.current = requestAnimationFrame(animate);
    };

    animFrameId.current = requestAnimationFrame(animate);

    // 12. Cleanup (Dispose WebGL resources on unmount)
    return () => {
      cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          if (mesh.material) {
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m) => m.dispose());
            } else {
              mesh.material.dispose();
            }
          }
        }
      });

      rupeeTexture.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 50% 25%, #081226 0%, #030611 100%)',
      }}
    />
  );
};
