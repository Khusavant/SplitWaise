import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ScrollWorld3DCanvasProps {
  scrollProgress: number; // 0.0 to 1.0 (smoothly scrubbed)
  isReducedMotion?: boolean;
}

export const ScrollWorld3DCanvas: React.FC<ScrollWorld3DCanvasProps> = ({
  scrollProgress,
  isReducedMotion = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<number>(0);
  const targetScrollRef = useRef<number>(0);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const animFrameId = useRef<number>(0);

  // Update target scroll
  useEffect(() => {
    targetScrollRef.current = Math.max(0, Math.min(1, scrollProgress));
  }, [scrollProgress]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    // -------------------------------------------------------------------------
    // 1. Scene, Camera, Renderer
    // -------------------------------------------------------------------------
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xfbf9f4, 0.012);

    const isMobile = width < 768;
    const camera = new THREE.PerspectiveCamera(isMobile ? 55 : 44, width / height, 0.1, 150);
    camera.position.set(0, 6.2, 9.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0); // transparent so CSS background / scrim shows through
    container.appendChild(renderer.domElement);

    // -------------------------------------------------------------------------
    // 2. Lighting Rig (Warm Cream, Deep Forest & Emerald Accents)
    // -------------------------------------------------------------------------
    const ambientLight = new THREE.AmbientLight(0xfff6ea, 1.4);
    scene.add(ambientLight);

    // Primary Warm Key Light
    const keyLight = new THREE.DirectionalLight(0xffedd5, 2.6);
    keyLight.position.set(15, 28, 20);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 100;
    keyLight.shadow.camera.left = -25;
    keyLight.shadow.camera.right = 25;
    keyLight.shadow.camera.top = 25;
    keyLight.shadow.camera.bottom = -25;
    keyLight.shadow.bias = -0.0001;
    scene.add(keyLight);

    // Forest Emerald Rim Light
    const emeraldRim = new THREE.DirectionalLight(0x10b981, 1.8);
    emeraldRim.position.set(-18, 15, -30);
    scene.add(emeraldRim);

    // Soft Lime Accent Point Light
    const limeGlow = new THREE.PointLight(0xa3e635, 2.8, 35);
    limeGlow.position.set(-6, 4, -54);
    scene.add(limeGlow);

    // Warm Brass Fill Light
    const warmFill = new THREE.PointLight(0xf59e0b, 1.6, 25);
    warmFill.position.set(2, 6, 2);
    scene.add(warmFill);

    // Subtle interactive mouse tracker light
    const mouseLight = new THREE.PointLight(0x34d399, 1.0, 18);
    mouseLight.position.set(0, 4, 8);
    scene.add(mouseLight);

    // -------------------------------------------------------------------------
    // 3. Materials Library (PBR Matte Low-Poly Ceramic, Leather, Wood, Brass)
    // -------------------------------------------------------------------------
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xf5efea,
      roughness: 0.85,
      metalness: 0.05,
    });

    const warmOakMat = new THREE.MeshStandardMaterial({
      color: 0x8b5a2b,
      roughness: 0.65,
      metalness: 0.1,
    });

    const porcelainMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
      metalness: 0.05,
    });

    const coffeeMat = new THREE.MeshStandardMaterial({
      color: 0x3d2314,
      roughness: 0.3,
      metalness: 0.05,
    });

    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0x6b4423,
      roughness: 0.7,
      metalness: 0.15,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.25,
      metalness: 0.9,
    });

    const forestGreenMat = new THREE.MeshStandardMaterial({
      color: 0x142e23,
      roughness: 0.45,
      metalness: 0.35,
    });

    const emeraldGlowingMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.8,
      roughness: 0.2,
      metalness: 0.6,
    });

    const softLimeGlowingMat = new THREE.MeshStandardMaterial({
      color: 0xa3e635,
      emissive: 0x84cc16,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.5,
    });

    const paperReceiptMat = new THREE.MeshStandardMaterial({
      color: 0xfbfbf8,
      roughness: 0.9,
      metalness: 0.0,
    });

    // -------------------------------------------------------------------------
    // 4. World Geometry Setup — 6 Interconnected Narrative Scenes
    // -------------------------------------------------------------------------

    // Global Terrain / Ground Ribbon
    const terrainGroup = new THREE.Group();
    scene.add(terrainGroup);

    // Diormama Bases along the journey
    const basePillars = [
      { x: 0, y: -0.6, z: 0, r: 6.5 },     // Scene 1: The Table
      { x: 0, y: -1.2, z: -13, r: 7.0 },   // Scene 2: The Expense Stack
      { x: 5, y: -0.8, z: -26, r: 6.0 },   // Scene 3: The Circle of Friends
      { x: 0, y: -0.8, z: -40, r: 7.5 },   // Scene 4: The Debt Network
      { x: -5, y: -0.8, z: -54, r: 6.5 },  // Scene 5: Simplified Settlement
      { x: 0, y: -0.6, z: -68, r: 8.0 },   // Scene 6: SplitWaise Sanctum
    ];

    basePillars.forEach((bp) => {
      const cylGeo = new THREE.CylinderGeometry(bp.r, bp.r + 0.8, 1.2, 48);
      const cylMesh = new THREE.Mesh(cylGeo, groundMat);
      cylMesh.position.set(bp.x, bp.y, bp.z);
      cylMesh.receiveShadow = true;
      terrainGroup.add(cylMesh);

      // Subtle brass rim ring around each diorama island
      const rimGeo = new THREE.TorusGeometry(bp.r, 0.06, 16, 64);
      const rimMesh = new THREE.Mesh(rimGeo, brassMat);
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.position.set(bp.x, bp.y + 0.6, bp.z);
      terrainGroup.add(rimMesh);
    });

    // Connecting ribbon path linking all islands
    const pathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.05, 0),
      new THREE.Vector3(0, -0.6, -13),
      new THREE.Vector3(5, -0.2, -26),
      new THREE.Vector3(0, -0.2, -40),
      new THREE.Vector3(-5, -0.2, -54),
      new THREE.Vector3(0, 0.0, -68),
    ]);
    const ribbonGeo = new THREE.TubeGeometry(pathCurve, 64, 0.22, 12, false);
    const ribbonMesh = new THREE.Mesh(ribbonGeo, forestGreenMat);
    ribbonMesh.receiveShadow = true;
    terrainGroup.add(ribbonMesh);

    // =========================================================================
    // SCENE 1 — THE OPENING WORLD (The Cafe Table, Food, Coffee, Receipts, Wallet)
    // =========================================================================
    const scene1Group = new THREE.Group();
    scene1Group.position.set(0, 0, 0);
    scene.add(scene1Group);

    // Table Top (Circular warm oak)
    const tableTopGeo = new THREE.CylinderGeometry(2.4, 2.4, 0.16, 48);
    const tableTop = new THREE.Mesh(tableTopGeo, warmOakMat);
    tableTop.position.set(0, 0.6, 0);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    scene1Group.add(tableTop);

    // Table Central Pedestal Base
    const tableLegGeo = new THREE.CylinderGeometry(0.2, 0.5, 0.6, 24);
    const tableLeg = new THREE.Mesh(tableLegGeo, brassMat);
    tableLeg.position.set(0, 0.3, 0);
    tableLeg.castShadow = true;
    scene1Group.add(tableLeg);

    // 2 Ceramic Coffee Cups with Saucers
    const cupPositions = [
      { x: -0.9, z: 0.5, rot: 0.2 },
      { x: 0.8, z: -0.6, rot: -0.4 },
    ];
    cupPositions.forEach((pos) => {
      const saucerGeo = new THREE.CylinderGeometry(0.38, 0.3, 0.04, 24);
      const saucer = new THREE.Mesh(saucerGeo, porcelainMat);
      saucer.position.set(pos.x, 0.7, pos.z);
      saucer.castShadow = true;
      scene1Group.add(saucer);

      const cupGeo = new THREE.CylinderGeometry(0.24, 0.18, 0.32, 24);
      const cup = new THREE.Mesh(cupGeo, porcelainMat);
      cup.position.set(pos.x, 0.86, pos.z);
      cup.castShadow = true;
      scene1Group.add(cup);

      // Coffee liquid
      const liquidGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.02, 24);
      const liquid = new THREE.Mesh(liquidGeo, coffeeMat);
      liquid.position.set(pos.x, 0.98, pos.z);
      scene1Group.add(liquid);

      // Handle
      const handleGeo = new THREE.TorusGeometry(0.12, 0.03, 8, 16, Math.PI);
      const handle = new THREE.Mesh(handleGeo, porcelainMat);
      handle.position.set(pos.x + 0.24, 0.86, pos.z);
      handle.rotation.z = -Math.PI / 2;
      scene1Group.add(handle);
    });

    // Leather Wallet
    const walletGeo = new THREE.BoxGeometry(0.7, 0.1, 0.5);
    const wallet = new THREE.Mesh(walletGeo, leatherMat);
    wallet.position.set(-0.2, 0.73, -0.7);
    wallet.rotation.y = 0.35;
    wallet.castShadow = true;
    scene1Group.add(wallet);

    // Brass wallet clip
    const clipGeo = new THREE.BoxGeometry(0.12, 0.12, 0.04);
    const clip = new THREE.Mesh(clipGeo, brassMat);
    clip.position.set(-0.2, 0.78, -0.46);
    clip.rotation.y = 0.35;
    scene1Group.add(clip);

    // Folded Restaurant Receipt with ₹ amounts
    const receiptGeo = new THREE.BoxGeometry(0.65, 0.02, 1.1);
    const receipt = new THREE.Mesh(receiptGeo, paperReceiptMat);
    receipt.position.set(0.6, 0.7, 0.4);
    receipt.rotation.y = -0.25;
    receipt.castShadow = true;
    scene1Group.add(receipt);

    // Miniature brass UPI Soundbox / Terminal
    const terminalGeo = new THREE.BoxGeometry(0.45, 0.35, 0.45);
    const terminal = new THREE.Mesh(terminalGeo, forestGreenMat);
    terminal.position.set(0.0, 0.85, 0.8);
    terminal.rotation.y = 0.1;
    terminal.castShadow = true;
    scene1Group.add(terminal);

    const terminalScreenGeo = new THREE.BoxGeometry(0.35, 0.18, 0.02);
    const terminalScreen = new THREE.Mesh(terminalScreenGeo, emeraldGlowingMat);
    terminalScreen.position.set(0.0, 0.9, 1.03);
    terminalScreen.rotation.y = 0.1;
    scene1Group.add(terminalScreen);

    // Floating UI Tag in 3D: "Friday Dinner · ₹2,400"
    const dinnerTagGeo = new THREE.BoxGeometry(1.6, 0.32, 0.04);
    const dinnerTag = new THREE.Mesh(dinnerTagGeo, emeraldGlowingMat);
    dinnerTag.position.set(0, 2.2, 0);
    dinnerTag.castShadow = true;
    scene1Group.add(dinnerTag);

    // =========================================================================
    // SCENE 2 — EVERY EXPENSE, ONE PLACE (Floating Receipts & Organized Stack)
    // =========================================================================
    const scene2Group = new THREE.Group();
    scene2Group.position.set(0, 0, -13);
    scene.add(scene2Group);

    // Array of 4 dimensional expense cards
    const expenseCards: THREE.Mesh[] = [];
    const cardData = [
      { color: 0x142e23, emissive: 0x0a1a14, label: 'Goa Flight · ₹14,200', x: -1.6, y: 1.8, z: 0.8, rx: 0.2, ry: 0.4 },
      { color: 0x10b981, emissive: 0x059669, label: 'Blinkit Groceries · ₹3,150', x: 1.5, y: 2.2, z: 0.2, rx: -0.15, ry: -0.3 },
      { color: 0xd4af37, emissive: 0x5a3e00, label: 'Social Drinks · ₹4,890', x: -1.2, y: 0.9, z: -0.9, rx: 0.1, ry: 0.25 },
      { color: 0x0e231b, emissive: 0x05120c, label: 'Flat 402 Rent · ₹28,000', x: 1.4, y: 1.2, z: -1.2, rx: -0.2, ry: -0.35 },
    ];

    cardData.forEach((cd) => {
      const cardMat = new THREE.MeshStandardMaterial({
        color: cd.color,
        emissive: cd.emissive,
        emissiveIntensity: 0.4,
        roughness: 0.35,
        metalness: 0.3,
      });
      const cardGeo = new THREE.BoxGeometry(1.8, 1.0, 0.06);
      const cardMesh = new THREE.Mesh(cardGeo, cardMat);
      cardMesh.position.set(cd.x, cd.y, cd.z);
      cardMesh.rotation.set(cd.rx, cd.ry, 0);
      cardMesh.castShadow = true;
      cardMesh.receiveShadow = true;
      scene2Group.add(cardMesh);
      expenseCards.push(cardMesh);

      // Gold border trim
      const edgeGeo = new THREE.BoxGeometry(1.84, 1.04, 0.02);
      const edgeMesh = new THREE.Mesh(edgeGeo, brassMat);
      edgeMesh.position.set(0, 0, -0.02);
      cardMesh.add(edgeMesh);
    });

    // Central Sorter Tray / Vault Organizer Base
    const organizerTrayGeo = new THREE.BoxGeometry(2.4, 0.3, 1.8);
    const organizerTray = new THREE.Mesh(organizerTrayGeo, forestGreenMat);
    organizerTray.position.set(0, 0.2, 0);
    organizerTray.receiveShadow = true;
    scene2Group.add(organizerTray);

    // =========================================================================
    // SCENE 3 — YOUR GROUP, YOUR STORY (Friendship Circle & Stylized Avatars)
    // =========================================================================
    const scene3Group = new THREE.Group();
    scene3Group.position.set(5, 0, -26);
    scene.add(scene3Group);

    // Center circular table
    const circleStageGeo = new THREE.CylinderGeometry(2.6, 2.8, 0.3, 40);
    const circleStage = new THREE.Mesh(circleStageGeo, warmOakMat);
    circleStage.position.set(0, 0.15, 0);
    circleStage.receiveShadow = true;
    scene3Group.add(circleStage);

    // 4 Stylized Friend Pedestals
    const friendNodes: THREE.Group[] = [];
    const friendProfiles = [
      { name: 'Arjun', color: 0x10b981, angle: 0 },
      { name: 'Priya', color: 0xd4af37, angle: Math.PI / 2 },
      { name: 'Rohan', color: 0x38bdf8, angle: Math.PI },
      { name: 'Sneha', color: 0xf43f5e, angle: (3 * Math.PI) / 2 },
    ];

    friendProfiles.forEach((fp) => {
      const friendGrp = new THREE.Group();
      const r = 1.6;
      friendGrp.position.set(Math.cos(fp.angle) * r, 0.3, Math.sin(fp.angle) * r);

      // Pedestal Cylinder
      const pedGeo = new THREE.CylinderGeometry(0.35, 0.4, 0.6, 24);
      const pedMesh = new THREE.Mesh(pedGeo, forestGreenMat);
      pedMesh.position.set(0, 0.3, 0);
      pedMesh.castShadow = true;
      friendGrp.add(pedMesh);

      // Glowing Identity Collar
      const collarGeo = new THREE.TorusGeometry(0.36, 0.04, 12, 32);
      const collarMat = new THREE.MeshStandardMaterial({
        color: fp.color,
        emissive: fp.color,
        emissiveIntensity: 0.9,
      });
      const collar = new THREE.Mesh(collarGeo, collarMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.6, 0);
      friendGrp.add(collar);

      // Stylized Avatar Sphere (Polished porcelain bust)
      const headGeo = new THREE.SphereGeometry(0.24, 24, 24);
      const headMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.25,
        metalness: 0.1,
      });
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(0, 0.92, 0);
      head.castShadow = true;
      friendGrp.add(head);

      scene3Group.add(friendGrp);
      friendNodes.push(friendGrp);
    });

    // Center Group Totem: Floating #GoaTrip & #Flat402 Emblem
    const totemGeo = new THREE.OctahedronGeometry(0.45, 0);
    const totem = new THREE.Mesh(totemGeo, emeraldGlowingMat);
    totem.position.set(0, 1.8, 0);
    totem.castShadow = true;
    scene3Group.add(totem);

    // =========================================================================
    // SCENE 4 — WHO OWES WHOM? (The Tangled Chaotic Debt Web)
    // =========================================================================
    const scene4Group = new THREE.Group();
    scene4Group.position.set(0, 0, -40);
    scene.add(scene4Group);

    // 4 Nodes for debt web
    const nodeGeo = new THREE.SphereGeometry(0.3, 24, 24);
    const debtNodeMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.7,
      roughness: 0.2,
    });

    const debtNodePositions = [
      new THREE.Vector3(-2.2, 1.2, -1.5),
      new THREE.Vector3(2.2, 1.5, -1.2),
      new THREE.Vector3(1.8, 0.9, 1.8),
      new THREE.Vector3(-1.9, 1.6, 1.6),
    ];

    debtNodePositions.forEach((pos) => {
      const nodeMesh = new THREE.Mesh(nodeGeo, debtNodeMat);
      nodeMesh.position.copy(pos);
      nodeMesh.castShadow = true;
      scene4Group.add(nodeMesh);

      const haloGeo = new THREE.TorusGeometry(0.42, 0.03, 8, 32);
      const haloMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.7 });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.copy(pos);
      halo.rotation.x = Math.PI / 2;
      scene4Group.add(halo);
    });

    // Tangled criss-crossing debt chords (6 lines showing chaotic IOUs)
    const tangledChords: THREE.Line[] = [];
    const chordPairs = [
      [0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]
    ];
    chordPairs.forEach(([i1, i2]) => {
      const p1 = debtNodePositions[i1];
      const p2 = debtNodePositions[i2];
      const mid = new THREE.Vector3()
        .addVectors(p1, p2)
        .multiplyScalar(0.5)
        .add(new THREE.Vector3(0, 0.4, 0)); // arch up

      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const points = curve.getPoints(24);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0xef4444, // red/amber warning indicating tension
        transparent: true,
        opacity: 0.85,
        linewidth: 2,
      });
      const chordLine = new THREE.Line(lineGeo, lineMat);
      scene4Group.add(chordLine);
      tangledChords.push(chordLine);
    });

    // =========================================================================
    // SCENE 5 — SIMPLIFIED SETTLEMENT (Min-Cash-Flow Greedy Convergence)
    // =========================================================================
    const scene5Group = new THREE.Group();
    scene5Group.position.set(-5, 0, -54);
    scene.add(scene5Group);

    // 2 Clean Emerald Streamlined Vectors (Only 2 direct transfers needed!)
    const simplifiedVectors: THREE.Mesh[] = [];
    const vectorPairs = [
      { start: new THREE.Vector3(-2.0, 1.2, 0), end: new THREE.Vector3(1.8, 1.2, 0), amount: '₹1,200 UPI' },
      { start: new THREE.Vector3(-1.0, 1.8, -1.2), end: new THREE.Vector3(1.2, 1.8, 1.4), amount: '₹600 UPI' },
    ];

    vectorPairs.forEach((vp) => {
      const dir = new THREE.Vector3().subVectors(vp.end, vp.start);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(vp.start, vp.end).multiplyScalar(0.5);

      const tubeCurve = new THREE.LineCurve3(vp.start, vp.end);
      const tubeGeo = new THREE.TubeGeometry(tubeCurve, 20, 0.08, 12, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x34d399,
        emissiveIntensity: 1.2,
        roughness: 0.1,
        metalness: 0.4,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      scene5Group.add(tubeMesh);
      simplifiedVectors.push(tubeMesh);

      // Glowing Arrow Head
      const coneGeo = new THREE.ConeGeometry(0.18, 0.4, 16);
      const coneMat = new THREE.MeshStandardMaterial({
        color: 0xa3e635,
        emissive: 0x84cc16,
        emissiveIntensity: 1.4,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.copy(vp.end);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      scene5Group.add(cone);
    });

    // 3D Floating Settlement Badge: "Min-Cash-Flow: 75% Fewer Hops"
    const settlementBadgeGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.1, 32);
    const settlementBadge = new THREE.Mesh(settlementBadgeGeo, emeraldGlowingMat);
    settlementBadge.position.set(0, 2.4, 0);
    settlementBadge.rotation.x = Math.PI / 4;
    scene5Group.add(settlementBadge);

    // =========================================================================
    // SCENE 6 — THE FINAL WORLD (The SplitWaise Monolith & Infinite Loop Insignia)
    // =========================================================================
    const scene6Group = new THREE.Group();
    scene6Group.position.set(0, 0, -68);
    scene.add(scene6Group);

    // Monolithic Dark Green Plinth
    const plinthGeo = new THREE.CylinderGeometry(3.0, 3.4, 0.8, 48);
    const plinth = new THREE.Mesh(plinthGeo, forestGreenMat);
    plinth.position.set(0, 0.4, 0);
    plinth.receiveShadow = true;
    scene6Group.add(plinth);

    // Polished Brass Trim Ring
    const plinthRingGeo = new THREE.TorusGeometry(3.05, 0.08, 16, 64);
    const plinthRing = new THREE.Mesh(plinthRingGeo, brassMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.set(0, 0.8, 0);
    scene6Group.add(plinthRing);

    // 3D SplitWaise Central Dynamic Insignia (Interlocking Infinity Ring)
    const insigniaGeo = new THREE.TorusKnotGeometry(0.9, 0.24, 128, 32, 2, 3);
    const insigniaMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.85,
    });
    const insignia = new THREE.Mesh(insigniaGeo, insigniaMat);
    insignia.position.set(0, 2.3, 0);
    insignia.castShadow = true;
    scene6Group.add(insignia);

    // Inner gold glowing core
    const coreGeo = new THREE.SphereGeometry(0.35, 32, 32);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
      roughness: 0.1,
      metalness: 0.9,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(0, 2.3, 0);
    scene6Group.add(core);

    // Glowing Indian Rupee (₹) Hologram Ring Base
    const rupeeRingGeo = new THREE.RingGeometry(1.6, 1.8, 48);
    const rupeeRingMat = new THREE.MeshBasicMaterial({
      color: 0xa3e635,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    });
    const rupeeRing = new THREE.Mesh(rupeeRingGeo, rupeeRingMat);
    rupeeRing.rotation.x = -Math.PI / 2;
    rupeeRing.position.set(0, 0.82, 0);
    scene6Group.add(rupeeRing);

    // Ambient floating golden particle constellation
    const particleCount = 180;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 30;
      particlePositions[i + 1] = Math.random() * 8 + 0.5;
      particlePositions[i + 2] = -Math.random() * 75 + 5;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x10b981,
      size: 0.08,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // -------------------------------------------------------------------------
    // 5. Continuous Camera Spline Flight & Dynamic Animation Engine
    // -------------------------------------------------------------------------

    // Keyframe trajectory for the continuous flight (calibrated to section progression)
    // 0.00 - 0.16 -> Scene 1: The Cafe Table
    // 0.18 - 0.33 -> Scene 2: Every Expense, One Place
    // 0.35 - 0.50 -> Scene 3: Your Group, Your Story
    // 0.52 - 0.67 -> Scene 4: Who Owes Whom?
    // 0.69 - 0.84 -> Scene 5: Simplified Settlement
    // 0.86 - 1.00 -> Scene 6: The Final World & SplitWaise Sanctum
    const cameraKeyframes = [
      // Scene 1: The Opening World (Table, coffee, wallet, receipts)
      { progress: 0.00, pos: new THREE.Vector3(0, 5.2, 7.8),     look: new THREE.Vector3(0, 0.5, 0) },
      { progress: 0.12, pos: new THREE.Vector3(-1.0, 2.2, 4.2),  look: new THREE.Vector3(0.6, 0.6, 0) },

      // Scene 2: Every Expense, One Place (Organized Stack of Receipts)
      { progress: 0.20, pos: new THREE.Vector3(-1.2, 2.2, -9.0),  look: new THREE.Vector3(0.6, 0.6, -13) },
      { progress: 0.32, pos: new THREE.Vector3(-1.0, 1.8, -10.0), look: new THREE.Vector3(0.6, 0.5, -13) },

      // Scene 3: Your Group, Your Story (Friendship Circle & Stylized Avatars)
      { progress: 0.38, pos: new THREE.Vector3(3.2, 3.0, -22),    look: new THREE.Vector3(5.2, 0.8, -26) },
      { progress: 0.49, pos: new THREE.Vector3(3.6, 2.4, -23),    look: new THREE.Vector3(5.2, 0.8, -26) },

      // Scene 4: Who Owes Whom? (Chaotic Debt Network)
      { progress: 0.54, pos: new THREE.Vector3(-1.4, 2.6, -36),   look: new THREE.Vector3(0.5, 0.8, -40) },
      { progress: 0.66, pos: new THREE.Vector3(-1.0, 2.0, -37),   look: new THREE.Vector3(0.5, 0.8, -40) },

      // Scene 5: Simplified Settlement (Clean Emerald Vectors)
      { progress: 0.72, pos: new THREE.Vector3(-6.2, 2.4, -50),   look: new THREE.Vector3(-4.6, 0.8, -54) },
      { progress: 0.83, pos: new THREE.Vector3(-6.0, 1.8, -51),   look: new THREE.Vector3(-4.6, 0.8, -54) },

      // Scene 6: The Final World (SplitWaise Monolith & Auth Card)
      { progress: 0.90, pos: new THREE.Vector3(0, 3.0, -62),     look: new THREE.Vector3(0, 1.8, -68) },
      { progress: 1.00, pos: new THREE.Vector3(0, 2.0, -63.5),   look: new THREE.Vector3(0, 1.8, -68) },
    ];

    function interpolateCamera(p: number) {
      if (p <= 0) return { pos: cameraKeyframes[0].pos.clone(), look: cameraKeyframes[0].look.clone() };
      if (p >= 1) {
        const last = cameraKeyframes[cameraKeyframes.length - 1];
        return { pos: last.pos.clone(), look: last.look.clone() };
      }

      for (let i = 0; i < cameraKeyframes.length - 1; i++) {
        const kf1 = cameraKeyframes[i];
        const kf2 = cameraKeyframes[i + 1];
        if (p >= kf1.progress && p <= kf2.progress) {
          const t = (p - kf1.progress) / (kf2.progress - kf1.progress);
          // Smooth Hermite / S-Curve Ease (3t^2 - 2t^3)
          const ease = t * t * (3 - 2 * t);
          const pos = new THREE.Vector3().lerpVectors(kf1.pos, kf2.pos, ease);
          const look = new THREE.Vector3().lerpVectors(kf1.look, kf2.look, ease);
          return { pos, look };
        }
      }
      return { pos: cameraKeyframes[0].pos.clone(), look: cameraKeyframes[0].look.clone() };
    }

    // -------------------------------------------------------------------------
    // 6. Interactive Mouse Tracking
    // -------------------------------------------------------------------------
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Handle Window Resizing
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      const isMob = width < 768;
      camera.aspect = width / height;
      camera.fov = isMob ? 55 : 44;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', handleResize);

    // -------------------------------------------------------------------------
    // 7. Render Loop (60 FPS / 120 FPS Buttery Scrub)
    // -------------------------------------------------------------------------
    let clock = new THREE.Clock();

    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Damped smooth scrub progress
      const targetP = isReducedMotion ? targetScrollRef.current : targetScrollRef.current;
      scrollRef.current += (targetP - scrollRef.current) * 0.085;
      const p = scrollRef.current;

      // Update camera position from spline trajectory
      const { pos, look } = interpolateCamera(p);

      // Subtle organic mouse parallax
      const parallaxFactor = isReducedMotion ? 0 : 0.45;
      camera.position.x = pos.x + mouseRef.current.x * parallaxFactor;
      camera.position.y = pos.y + mouseRef.current.y * (parallaxFactor * 0.5);
      camera.position.z = pos.z;

      const currentLook = look.clone();
      currentLook.x += mouseRef.current.x * (parallaxFactor * 0.2);
      camera.lookAt(currentLook);

      // Update interactive mouse light position
      mouseLight.position.set(camera.position.x, camera.position.y, camera.position.z - 2);

      // Scene 1: Floating tag subtle bob
      dinnerTag.position.y = 2.2 + Math.sin(elapsedTime * 2.0) * 0.06;

      // Scene 2: Animate cards organizing into a stack as progress reaches Scene 2 (0.15 - 0.28)
      const s2Factor = Math.max(0, Math.min(1, (p - 0.15) / 0.12)); // 0 when loose, 1 when stacked neatly
      expenseCards.forEach((card, idx) => {
        const orig = cardData[idx];
        // Target stacked position: stacked neatly on the tray
        const stackX = 0;
        const stackY = 0.5 + idx * 0.12;
        const stackZ = 0;
        card.position.x = THREE.MathUtils.lerp(orig.x, stackX, s2Factor);
        card.position.y = THREE.MathUtils.lerp(orig.y, stackY, s2Factor);
        card.position.z = THREE.MathUtils.lerp(orig.z, stackZ, s2Factor);
        card.rotation.x = THREE.MathUtils.lerp(orig.rx, Math.PI / 2, s2Factor);
        card.rotation.y = THREE.MathUtils.lerp(orig.ry, 0, s2Factor);
      });

      // Scene 3: Rotate totem & pulse friend rings
      totem.rotation.y = elapsedTime * 0.8;
      totem.rotation.x = Math.sin(elapsedTime * 1.2) * 0.2;
      friendNodes.forEach((node, i) => {
        node.position.y = 0.3 + Math.sin(elapsedTime * 2.0 + i) * 0.04;
      });

      // Scene 4 & 5: Animate chaotic debt chords pulsing & dissolving into Scene 5
      tangledChords.forEach((chord, i) => {
        const lineMat = chord.material as THREE.LineBasicMaterial;
        // As user enters Scene 5 (around 0.68 to 0.78), chaotic red chords dissolve
        const s5Factor = Math.max(0, Math.min(1, (p - 0.68) / 0.08));
        lineMat.opacity = (0.75 + Math.sin(elapsedTime * 4.0 + i) * 0.25) * (1 - s5Factor);
      });

      // Scene 5: Animate simplified vectors pulsing with emerald energy
      simplifiedVectors.forEach((vec) => {
        const mat = vec.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 1.0 + Math.sin(elapsedTime * 3.5) * 0.35;
      });
      settlementBadge.rotation.z = elapsedTime * 0.5;

      // Scene 6: Majestic SplitWaise Insignia slow spin
      insignia.rotation.y = elapsedTime * 0.45;
      insignia.rotation.x = Math.sin(elapsedTime * 0.3) * 0.15;
      core.position.y = 2.3 + Math.sin(elapsedTime * 1.5) * 0.08;
      rupeeRing.rotation.z = -elapsedTime * 0.3;

      // Gentle drift of golden background particles
      const positions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 1; i < particleCount * 3; i += 3) {
        positions[i] += 0.003;
        if (positions[i] > 10) positions[i] = 0;
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // -------------------------------------------------------------------------
    // Cleanup
    // -------------------------------------------------------------------------
    return () => {
      cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);

      // Dispose geometries, materials, renderer
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else if (obj.material) {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isReducedMotion]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden"
      style={{ zIndex: 1 }}
      aria-hidden="true"
    />
  );
};
