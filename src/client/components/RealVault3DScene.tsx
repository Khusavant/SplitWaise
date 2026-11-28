import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface RealVault3DSceneProps {
  scrollProgress: number; // 0.0 to 1.0 (smoothly scrubbed)
  isUnlocked?: boolean;
  isMuted?: boolean;
  onWheelSpin?: () => void;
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
    scene.fog = new THREE.FogExp2(0x060911, 0.045);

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
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    // 2. Realistic Studio Lighting
    const ambientLight = new THREE.AmbientLight(0x0a1120, 1.8);
    scene.add(ambientLight);

    // Key Light (Cool white/titanium sheen)
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(6, 9, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    // Gold Rim Light (Warm amber sheen on gold bullion & coins)
    const goldRimLight = new THREE.PointLight(0xf59e0b, 5.0, 18);
    goldRimLight.position.set(-4, 2, -1);
    scene.add(goldRimLight);

    // Laser & Tactical Crimson Accent
    const crimsonLight = new THREE.PointLight(0xef4444, 4.0, 15);
    crimsonLight.position.set(3, -3, 3);
    scene.add(crimsonLight);

    // Treasury Cyan Volumetric Fill
    const cyanLight = new THREE.PointLight(0x06b6d4, 3.5, 20);
    cyanLight.position.set(0, 1, -4.5);
    scene.add(cyanLight);

    // Interactive mouse-tracking light
    const mouseLight = new THREE.PointLight(0xffffff, 1.5, 10);
    mouseLight.position.set(0, 0, 6);
    scene.add(mouseLight);

    // 3. Materials Library (PBR Metalness & Roughness)
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x161e2e,
      metalness: 0.92,
      roughness: 0.28,
    });

    const brushedTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.88,
      roughness: 0.22,
    });

    const polishedChromeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.98,
      roughness: 0.08,
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffc72c,
      metalness: 0.96,
      roughness: 0.14,
      emissive: 0x4a3200,
      emissiveIntensity: 0.2,
    });

    const laserMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.75,
    });

    // 4. Procedural Rupee Coin Texture Generator
    const createRupeeTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Gold Radial Background
        const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 256);
        grad.addColorStop(0, '#ffd700');
        grad.addColorStop(0.7, '#d4af37');
        grad.addColorStop(1, '#996515');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);

        // Outer Milled Rim with teeth
        ctx.lineWidth = 14;
        ctx.strokeStyle = '#664200';
        ctx.beginPath();
        ctx.arc(256, 256, 240, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 4;
        ctx.strokeStyle = '#fff176';
        ctx.beginPath();
        ctx.arc(256, 256, 224, 0, Math.PI * 2);
        ctx.stroke();

        // Security Ticks around perimeter
        for (let i = 0; i < 48; i++) {
          const angle = (i / 48) * Math.PI * 2;
          const x1 = 256 + Math.cos(angle) * 224;
          const y1 = 256 + Math.sin(angle) * 224;
          const x2 = 256 + Math.cos(angle) * 238;
          const y2 = 256 + Math.sin(angle) * 238;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        // Embossed ₹ Rupee Symbol
        ctx.fillStyle = '#422800';
        ctx.font = '900 230px "JetBrains Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('₹', 256, 260);

        // Highlight layer for 3D depth
        ctx.fillStyle = '#fff9c4';
        ctx.fillText('₹', 253, 257);

        // Circular security micro-text
        ctx.fillStyle = '#664200';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('SPLITWAISE · 2026 · SECURED', 256, 420);
      }
      return new THREE.CanvasTexture(canvas);
    };

    const rupeeTexture = createRupeeTexture();
    const coinFaceMat = new THREE.MeshStandardMaterial({
      map: rupeeTexture,
      metalness: 0.94,
      roughness: 0.16,
    });
    const coinMaterials = [brushedTitaniumMat, coinFaceMat, coinFaceMat];

    // 5. Build 3D Vault Door Assembly
    const vaultAssembly = new THREE.Group();
    scene.add(vaultAssembly);

    // Massive Outer Steel Bulkhead Frame
    const frameGeo = new THREE.TorusGeometry(3.6, 0.45, 24, 64);
    const frameMesh = new THREE.Mesh(frameGeo, darkSteelMat);
    frameMesh.position.set(0, 0, 0);
    vaultAssembly.add(frameMesh);

    // Perimeter Heavy Steel Rivets
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const rivetGeo = new THREE.SphereGeometry(0.09, 12, 12);
      const rivet = new THREE.Mesh(rivetGeo, polishedChromeMat);
      rivet.position.set(Math.cos(angle) * 3.6, Math.sin(angle) * 3.6, 0.45);
      vaultAssembly.add(rivet);
    }

    // Heavy Left Hinge Assembly (Pivot point for door opening)
    const hingePivot = new THREE.Group();
    hingePivot.position.set(-3.45, 0, 0);
    vaultAssembly.add(hingePivot);

    // Door Sub-Group attached to hinge
    const doorSubGroup = new THREE.Group();
    doorSubGroup.position.set(3.45, 0, 0); // Center the door relative to hinge
    hingePivot.add(doorSubGroup);

    // Main Stepped Cylindrical Vault Door
    const doorBodyGeo = new THREE.CylinderGeometry(3.3, 3.3, 0.5, 64);
    doorBodyGeo.rotateX(Math.PI / 2);
    const doorBodyMesh = new THREE.Mesh(doorBodyGeo, brushedTitaniumMat);
    doorBodyMesh.castShadow = true;
    doorBodyMesh.receiveShadow = true;
    doorSubGroup.add(doorBodyMesh);

    // Inner Recessed Steel Core
    const innerCoreGeo = new THREE.CylinderGeometry(2.6, 2.6, 0.55, 64);
    innerCoreGeo.rotateX(Math.PI / 2);
    const innerCoreMesh = new THREE.Mesh(innerCoreGeo, darkSteelMat);
    doorSubGroup.add(innerCoreMesh);

    // Emissive Ring Indicator (Red locked -> Emerald open)
    const indicatorRingGeo = new THREE.TorusGeometry(2.35, 0.05, 16, 64);
    const indicatorRingMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
    });
    const indicatorRingMesh = new THREE.Mesh(indicatorRingGeo, indicatorRingMat);
    indicatorRingMesh.position.set(0, 0, 0.3);
    doorSubGroup.add(indicatorRingMesh);

    // 8 Radial Chrome Locking Bolts
    const boltMeshes: THREE.Mesh[] = [];
    const boltAngles: number[] = [];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const boltGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.8, 20);
      boltGeo.rotateZ(Math.PI / 2);
      const bolt = new THREE.Mesh(boltGeo, polishedChromeMat);
      bolt.position.set(Math.cos(angle) * 3.3, Math.sin(angle) * 3.3, 0);
      bolt.rotation.z = angle;
      doorSubGroup.add(bolt);
      boltMeshes.push(bolt);
      boltAngles.push(angle);
    }

    // Heavy Central Combination Steering Wheel / Helm
    const helmGroup = new THREE.Group();
    helmGroup.position.set(0, 0, 0.4);
    doorSubGroup.add(helmGroup);

    // Wheel Central Hub
    const hubGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.35, 32);
    hubGeo.rotateX(Math.PI / 2);
    const hubMesh = new THREE.Mesh(hubGeo, polishedChromeMat);
    helmGroup.add(hubMesh);

    // 6 Chrome Spokes with Spherical Grips
    for (let i = 0; i < 6; i++) {
      const spokeAngle = (i / 6) * Math.PI * 2;
      const spokeGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.4, 16);
      const spoke = new THREE.Mesh(spokeGeo, polishedChromeMat);
      spoke.position.set(Math.cos(spokeAngle) * 0.7, Math.sin(spokeAngle) * 0.7, 0);
      spoke.rotation.z = spokeAngle - Math.PI / 2;
      helmGroup.add(spoke);

      const gripGeo = new THREE.SphereGeometry(0.14, 16, 16);
      const grip = new THREE.Mesh(gripGeo, polishedChromeMat);
      grip.position.set(Math.cos(spokeAngle) * 1.45, Math.sin(spokeAngle) * 1.45, 0);
      helmGroup.add(grip);
    }

    // 6. Build Inner Treasury: 3D Stack of Gold Bars (24K Gold Bullion)
    const treasuryGroup = new THREE.Group();
    treasuryGroup.position.set(0, -0.6, -3.2);
    scene.add(treasuryGroup);

    // Polished Pedestal
    const pedestalGeo = new THREE.CylinderGeometry(2.4, 2.6, 0.4, 32);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      metalness: 0.9,
      roughness: 0.2,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.set(0, -0.2, 0);
    pedestal.receiveShadow = true;
    treasuryGroup.add(pedestal);

    // Pyramid Stack of 14 Gold Ingots
    const goldBarGeo = new THREE.BoxGeometry(0.85, 0.24, 0.42);
    const createGoldBar = (x: number, y: number, z: number, rotY = 0) => {
      const bar = new THREE.Mesh(goldBarGeo, goldMat);
      bar.position.set(x, y, z);
      bar.rotation.y = rotY;
      bar.castShadow = true;
      bar.receiveShadow = true;
      treasuryGroup.add(bar);
      return bar;
    };

    // Row 1 (Bottom 4 bars)
    createGoldBar(-0.9, 0.12, 0);
    createGoldBar(-0.3, 0.12, 0);
    createGoldBar(0.3, 0.12, 0);
    createGoldBar(0.9, 0.12, 0);

    // Row 2 (3 bars offset)
    createGoldBar(-0.6, 0.36, 0);
    createGoldBar(0, 0.36, 0);
    createGoldBar(0.6, 0.36, 0);

    // Row 3 (2 bars)
    createGoldBar(-0.3, 0.6, 0);
    createGoldBar(0.3, 0.6, 0);

    // Top Crest Bar
    createGoldBar(0, 0.84, 0);

    // Back / Side cross-bars for realism
    createGoldBar(-0.45, 0.12, -0.4, Math.PI / 2);
    createGoldBar(0.45, 0.12, -0.4, Math.PI / 2);
    createGoldBar(0, 0.36, -0.4, Math.PI / 2);

    // 7. Floating 3D Rupee (₹ INR) & Multi-Currency Coins in Orbit
    const coinsGroup = new THREE.Group();
    scene.add(coinsGroup);

    const coinGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.08, 36);
    const coinMeshes: THREE.Mesh[] = [];
    const coinOrbits = [
      { radius: 2.5, speed: 0.7, yOffset: 0.4, tilt: 0.3, phase: 0 },
      { radius: 2.8, speed: -0.5, yOffset: -0.2, tilt: -0.4, phase: Math.PI / 3 },
      { radius: 2.2, speed: 0.9, yOffset: 0.9, tilt: 0.6, phase: (Math.PI * 2) / 3 },
      { radius: 3.1, speed: -0.6, yOffset: -0.7, tilt: 0.2, phase: Math.PI },
      { radius: 2.6, speed: 0.8, yOffset: 0.1, tilt: -0.5, phase: (Math.PI * 4) / 3 },
      { radius: 2.9, speed: -0.7, yOffset: 0.7, tilt: 0.4, phase: (Math.PI * 5) / 3 },
    ];

    coinOrbits.forEach((cfg) => {
      const coin = new THREE.Mesh(coinGeo, coinMaterials);
      coin.castShadow = true;
      coinsGroup.add(coin);
      coinMeshes.push(coin);
    });

    // 8. Bilateral Debt Laser Security Grid
    const laserGridGroup = new THREE.Group();
    laserGridGroup.position.set(0, 0.2, -1.8);
    scene.add(laserGridGroup);

    for (let i = -4; i <= 4; i++) {
      const beamGeo = new THREE.CylinderGeometry(0.015, 0.015, 6, 8);
      const beam = new THREE.Mesh(beamGeo, laserMat);
      beam.position.set(i * 0.5, 0, 0);
      laserGridGroup.add(beam);
    }
    const crossBeamGeo = new THREE.CylinderGeometry(0.015, 0.015, 4.5, 8);
    crossBeamGeo.rotateZ(Math.PI / 2);
    const crossBeam1 = new THREE.Mesh(crossBeamGeo, laserMat);
    crossBeam1.position.set(0, 1.2, 0);
    laserGridGroup.add(crossBeam1);
    const crossBeam2 = new THREE.Mesh(crossBeamGeo, laserMat);
    crossBeam2.position.set(0, -1.2, 0);
    laserGridGroup.add(crossBeam2);

    // 9. Floating Golden Dust Particles (600 particles)
    const particleCount = 600;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 14;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 12;

      particleVelocities[i * 3] = (Math.random() - 0.5) * 0.003;
      particleVelocities[i * 3 + 1] = Math.random() * 0.006 + 0.002;
      particleVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.003;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0xfbbf24,
      size: 0.045,
      transparent: true,
      opacity: 0.65,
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

    // 11. Render & Camera Journey Interpolation Loop
    let currentDampedScroll = 0;
    const startTime = performance.now();

    const animate = () => {
      const time = (performance.now() - startTime) / 1000;

      // Smooth scroll lerp (signature Alex Bender frictionless damping)
      const targetScroll = Math.max(0, Math.min(1, scrollRef.current));
      currentDampedScroll += (targetScroll - currentDampedScroll) * 0.08;

      // Update Mouse Follow Light
      mouseLight.position.x = mouseRef.current.x * 4;
      mouseLight.position.y = mouseRef.current.y * 3;

      // --- STAGE CAMERA JOURNEY ---
      // Stage 1 (0.0 to 0.22): Exterior Lock Face
      // Stage 2 (0.22 to 0.48): Mechanical Spin & Bolt Unlock & Door Opens
      // Stage 3 (0.48 to 0.75): Deep Treasury & Gold & Laser Shield
      // Stage 4 (0.75 to 1.0): Terminal Console Clearance
      let camX = 0;
      let camY = 0;
      let camZ = 10.5;
      let lookX = 0;
      let lookY = 0;
      let lookZ = 0;

      if (currentDampedScroll <= 0.25) {
        // Stage 1: Facing shut vault door
        const p = currentDampedScroll / 0.25;
        camX = THREE.MathUtils.lerp(0, 0.4, p);
        camY = THREE.MathUtils.lerp(0, 0.15, p);
        camZ = THREE.MathUtils.lerp(10.5, 8.2, p);
        lookX = THREE.MathUtils.lerp(0, 0.2, p);
        lookY = THREE.MathUtils.lerp(0, 0.1, p);
        lookZ = 0;
      } else if (currentDampedScroll <= 0.55) {
        // Stage 2: Camera sweeps in as door unlocks and swings open
        const p = (currentDampedScroll - 0.25) / 0.3;
        camX = THREE.MathUtils.lerp(0.4, 0.8, p);
        camY = THREE.MathUtils.lerp(0.15, -0.1, p);
        camZ = THREE.MathUtils.lerp(8.2, 4.4, p);
        lookX = THREE.MathUtils.lerp(0.2, 0, p);
        lookY = THREE.MathUtils.lerp(0.1, 0.15, p);
        lookZ = THREE.MathUtils.lerp(0, -2.5, p);
      } else if (currentDampedScroll <= 0.8) {
        // Stage 3: Inside the Treasury chamber admiring the gold & rupee coins
        const p = (currentDampedScroll - 0.55) / 0.25;
        camX = THREE.MathUtils.lerp(0.8, -0.3, p);
        camY = THREE.MathUtils.lerp(-0.1, 0.3, p);
        camZ = THREE.MathUtils.lerp(4.4, 3.2, p);
        lookX = THREE.MathUtils.lerp(0, 0, p);
        lookY = THREE.MathUtils.lerp(0.15, 0.2, p);
        lookZ = THREE.MathUtils.lerp(-2.5, -3.2, p);
      } else {
        // Stage 4: Aligned with the high-tech terminal console
        const p = (currentDampedScroll - 0.8) / 0.2;
        camX = THREE.MathUtils.lerp(-0.3, -0.85, p);
        camY = THREE.MathUtils.lerp(0.3, 0.7, p);
        camZ = THREE.MathUtils.lerp(3.2, 2.7, p);
        lookX = THREE.MathUtils.lerp(0, 0.1, p);
        lookY = THREE.MathUtils.lerp(0.2, 0.15, p);
        lookZ = THREE.MathUtils.lerp(-3.2, -1.5, p);
      }

      // Add gentle mouse gyro parallax
      camera.position.x = camX + mouseRef.current.x * 0.35;
      camera.position.y = camY + mouseRef.current.y * 0.25;
      camera.position.z = camZ;
      camera.lookAt(lookX, lookY, lookZ);

      // --- VAULT MECHANICAL ANIMATION ---
      // 1. Wheel Spins (720 degrees between scroll 0.05 and 0.35)
      const wheelProgress = Math.max(0, Math.min(1, (currentDampedScroll - 0.05) / 0.3));
      helmGroup.rotation.z = wheelProgress * Math.PI * 4;

      // 2. Bolts Retract (between scroll 0.18 and 0.38)
      const boltProgress = Math.max(0, Math.min(1, (currentDampedScroll - 0.18) / 0.2));
      const boltRadius = THREE.MathUtils.lerp(3.3, 2.92, boltProgress);
      boltMeshes.forEach((bolt, idx) => {
        const angle = boltAngles[idx];
        bolt.position.set(Math.cos(angle) * boltRadius, Math.sin(angle) * boltRadius, 0);
      });

      // 3. Status Ring changes color (Red -> Emerald Green)
      if (currentDampedScroll >= 0.28 || isUnlocked) {
        indicatorRingMat.color.setHex(0x10b981); // Emerald
      } else {
        indicatorRingMat.color.setHex(0xef4444); // Crimson Locked
      }

      // 4. Door Swings Open on Hinge (between scroll 0.28 and 0.60)
      const doorOpenProgress = Math.max(0, Math.min(1, (currentDampedScroll - 0.28) / 0.32));
      hingePivot.rotation.y = -doorOpenProgress * (Math.PI * 0.44); // 80 degrees open!

      // --- TREASURY & COINS ORBIT ANIMATION ---
      // Coins orbiting in 3D physics loops
      coinOrbits.forEach((cfg, idx) => {
        const coin = coinMeshes[idx];
        const coinAngle = time * cfg.speed + cfg.phase + currentDampedScroll * 4;
        coin.position.x = Math.cos(coinAngle) * cfg.radius;
        coin.position.z = Math.sin(coinAngle) * cfg.radius - 3.2;
        coin.position.y = cfg.yOffset + Math.sin(time * 1.5 + idx) * 0.15;

        coin.rotation.x = time * 0.8 + cfg.tilt;
        coin.rotation.y = coinAngle;
        coin.rotation.z = Math.sin(time + idx) * 0.2;
      });

      // Bilateral Laser pulse effect
      const laserPulse = Math.sin(time * 4) * 0.15 + 0.85;
      laserMat.opacity = THREE.MathUtils.lerp(0.2, 0.8 * laserPulse, Math.min(1, currentDampedScroll * 1.8));

      // Golden Dust Particles Flow
      const posArray = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        posArray[i * 3 + 1] += particleVelocities[i * 3 + 1];
        posArray[i * 3] += Math.sin(time * 0.5 + i) * 0.001;

        // Reset if escaped top
        if (posArray[i * 3 + 1] > 6) {
          posArray[i * 3 + 1] = -5;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      // Render Scene
      renderer.render(scene, camera);
      animFrameId.current = requestAnimationFrame(animate);
    };

    animFrameId.current = requestAnimationFrame(animate);

    // 12. Strict Cleanup (Dispose all WebGL resources on unmount)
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
        background: 'radial-gradient(ellipse at 50% 30%, #0c1222 0%, #030712 100%)',
      }}
    />
  );
};
