/**
 * FOREST LOVER — 3D Interactive WebGL Forest World
 * Three.js Powered: Realistic forest terrain, towering redwood trees, foliage layers,
 * floating pollen spores, atmospheric sun god-rays, drag-to-explore camera physics,
 * and click-and-hold discovery lens.
 */

class ForestWorld3D {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    // Interaction state
    this.isDragging = false;
    this.prevMouseX = 0;
    this.prevMouseY = 0;
    this.targetRotationY = 0;
    this.targetRotationX = 0;
    this.currentRotationY = 0;
    this.currentRotationX = 0;
    this.scrollProgress = 0;

    // Click and hold revelation state
    this.isHolding = false;
    this.holdProgress = 0;
    this.secretAnimalLayer = null;

    // Environmental elements
    this.particles = null;
    this.particlePositions = null;
    this.godRayRings = [];
    this.trees = [];

    this.init();
  }

  init() {
    // 1. Scene & Depth Fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x080C09);
    this.scene.fog = new THREE.FogExp2(0x101D16, 0.028);

    // 2. Camera Setup
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(55, aspect, 0.1, 1000);
    this.camera.position.set(0, 2.5, 12);

    // 3. Renderer with antialiasing and tone mapping
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance",
      alpha: false
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    // 4. Natural Cinematic Lighting
    const ambientLight = new THREE.AmbientLight(0x384A3B, 1.2);
    this.scene.add(ambientLight);

    const sunGodRayLight = new THREE.DirectionalLight(0xF4E7D0, 2.4);
    sunGodRayLight.position.set(15, 30, 20);
    this.scene.add(sunGodRayLight);

    const groundBounceLight = new THREE.DirectionalLight(0x233124, 0.8);
    groundBounceLight.position.set(0, -10, 0);
    this.scene.add(groundBounceLight);

    // 5. Build Environment
    this.createForestTerrain();
    this.createRedwoodTrunks();
    this.createFoliageCanopy();
    this.createAtmosphericSpores();
    this.createSunbeamRays();
    this.createSecretWildlifeIllusion();

    // 6. Bind Event Listeners
    this.bindEvents();
    this.animate();
  }

  createForestTerrain() {
    // Uneven mossy forest ground
    const geometry = new THREE.PlaneGeometry(80, 80, 48, 48);
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      // Gentle natural hills
      const elevation = Math.sin(vx * 0.15) * Math.cos(vy * 0.15) * 0.9 + Math.sin(vx * 0.05) * 0.5;
      pos.setZ(i, elevation);
    }
    geometry.computeVertexNormals();

    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x142017,
      roughness: 0.9,
      metalness: 0.1,
      flatShading: true
    });

    const groundMesh = new THREE.Mesh(geometry, groundMaterial);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = -1.2;
    this.scene.add(groundMesh);
  }

  createRedwoodTrunks() {
    const trunkMaterial = new THREE.MeshStandardMaterial({
      color: 0x1A140F,
      roughness: 0.95,
      metalness: 0.05
    });

    const trunkGeometry = new THREE.CylinderGeometry(0.7, 1.1, 28, 12);

    // Scatter realistic ancient forest trees with organic offsets
    const treeCoordinates = [
      { x: -5, z: 2 }, { x: 5.5, z: 1 }, { x: -8, z: -4 },
      { x: 8, z: -3 }, { x: -3.5, z: -9 }, { x: 4, z: -8 },
      { x: -11, z: -14 }, { x: 10, z: -15 }, { x: 0.5, z: -18 },
      { x: -6.5, z: -22 }, { x: 7, z: -24 }, { x: -2, z: -28 }
    ];

    treeCoordinates.forEach((coord, idx) => {
      const tree = new THREE.Group();

      const mesh = new THREE.Mesh(trunkGeometry, trunkMaterial);
      mesh.position.y = 12;
      mesh.rotation.z = (Math.random() - 0.5) * 0.08;
      tree.add(mesh);

      // Low mossy base skirt
      const baseGeo = new THREE.CylinderGeometry(1.0, 1.6, 2.5, 10);
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e2f1e, roughness: 1.0 });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.y = 0.2;
      tree.add(baseMesh);

      tree.position.set(coord.x, -1, coord.z);
      this.scene.add(tree);
      this.trees.push(tree);
    });
  }

  createFoliageCanopy() {
    // Upper hanging leafy branches
    const foliageGeo = new THREE.DodecahedronGeometry(2.8, 1);
    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x223624,
      roughness: 0.85,
      flatShading: true
    });

    for (let i = 0; i < 22; i++) {
      const foliage = new THREE.Mesh(foliageGeo, foliageMat);
      foliage.position.set(
        (Math.random() - 0.5) * 24,
        14 + Math.random() * 6,
        (Math.random() - 0.5) * 28
      );
      foliage.scale.set(1.4, 0.8, 1.4);
      this.scene.add(foliage);
    }
  }

  createAtmosphericSpores() {
    // Drifting luminescent forest dust & golden spores
    const particleCount = 600;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 36;
      positions[i + 1] = Math.random() * 16 - 1;
      positions[i + 2] = (Math.random() - 0.5) * 36;
      scales[i / 3] = Math.random() * 0.8 + 0.2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Canvas particle texture
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 32;
    pCanvas.height = 32;
    const pCtx = pCanvas.getContext('2d');
    const grad = pCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(235, 218, 180, 1)');
    grad.addColorStop(0.3, 'rgba(180, 195, 145, 0.6)');
    grad.addColorStop(1, 'rgba(16, 29, 22, 0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, 0, 32, 32);

    const pTex = new THREE.CanvasTexture(pCanvas);

    const material = new THREE.PointsMaterial({
      size: 0.45,
      map: pTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.75
    });

    this.particles = new THREE.Points(geometry, material);
    this.particlePositions = positions;
    this.scene.add(this.particles);
  }

  createSunbeamRays() {
    // Volumetric angled light shafts filtering through canopy
    const rayGeo = new THREE.CylinderGeometry(0.2, 3.8, 32, 12, 1, true);
    const rayMat = new THREE.MeshBasicMaterial({
      color: 0xE8DBC2,
      transparent: true,
      opacity: 0.045,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    for (let i = 0; i < 5; i++) {
      const ray = new THREE.Mesh(rayGeo, rayMat);
      ray.position.set(-6 + i * 4, 10, -4 - i * 3);
      ray.rotation.z = 0.32;
      ray.rotation.x = -0.25;
      this.scene.add(ray);
      this.godRayRings.push(ray);
    }
  }

  createSecretWildlifeIllusion() {
    // Hidden luminous tiger eyes / silhouette in the deep forest discovered via click-and-hold
    const eyeGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const eyeMat = new THREE.MeshBasicMaterial({
      color: 0xF7D070,
      transparent: true,
      opacity: 0
    });

    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.35, 1.6, -14);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.35, 1.6, -14);

    this.secretAnimalLayer = new THREE.Group();
    this.secretAnimalLayer.add(leftEye);
    this.secretAnimalLayer.add(rightEye);
    this.secretAnimalMat = eyeMat;

    this.scene.add(this.secretAnimalLayer);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.onWindowResize());

    // Drag-to-explore interaction
    window.addEventListener('mousedown', (e) => this.onPointerDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => this.onPointerMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', () => this.onPointerUp());

    // Mobile touch support
    window.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) {
        this.onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('touchend', () => this.onPointerUp());

    // Scroll tracking for scene transitions
    window.addEventListener('scroll', () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      this.scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    }, { passive: true });
  }

  onPointerDown(clientX, clientY) {
    this.isDragging = true;
    this.prevMouseX = clientX;
    this.prevMouseY = clientY;

    // Trigger Click-and-Hold revelation
    this.isHolding = true;
    const follower = document.querySelector('.custom-cursor-follower');
    if (follower) follower.classList.add('holding');
  }

  onPointerMove(clientX, clientY) {
    // Dynamic subtle eye tracking if gateway is open
    const eyePupils = document.querySelectorAll('.eye-pupil');
    if (eyePupils.length > 0) {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const deltaX = (clientX - centerX) / centerX;
      const deltaY = (clientY - centerY) / centerY;
      eyePupils.forEach(pupil => {
        pupil.style.transform = `translate(calc(-50% + ${deltaX * 14}px), calc(-50% + ${deltaY * 6}px))`;
      });
    }

    if (!this.isDragging) return;

    const deltaX = clientX - this.prevMouseX;
    const deltaY = clientY - this.prevMouseY;

    this.targetRotationY += deltaX * 0.0035;
    this.targetRotationX += deltaY * 0.0018;

    // Constrain pitch so camera never flips
    this.targetRotationX = Math.max(-0.4, Math.min(0.35, this.targetRotationX));

    this.prevMouseX = clientX;
    this.prevMouseY = clientY;
  }

  onPointerUp() {
    this.isDragging = false;
    this.isHolding = false;
    const follower = document.querySelector('.custom-cursor-follower');
    if (follower) follower.classList.remove('holding');
  }

  onWindowResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();

    // 1. Smooth Camera Physics Interpolation (Lerp damping)
    this.currentRotationY += (this.targetRotationY - this.currentRotationY) * 0.06;
    this.currentRotationX += (this.targetRotationX - this.currentRotationX) * 0.06;

    // Natural ambient breathing sway when idle
    const swayX = Math.sin(elapsedTime * 0.45) * 0.015;
    const swayY = Math.cos(elapsedTime * 0.35) * 0.02;

    this.camera.rotation.y = this.currentRotationY + swayX;
    this.camera.rotation.x = this.currentRotationX + swayY;

    // 2. Camera travel along Z-axis as user scrolls through stories
    const scrollZ = 12 - this.scrollProgress * 26;
    this.camera.position.z += (scrollZ - this.camera.position.z) * 0.08;

    // 3. Spore Particle Motion
    if (this.particles && this.particlePositions) {
      const pos = this.particles.geometry.attributes.position.array;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= delta * 0.4; // Slowly drift downward like pollen
        if (pos[i] < -1.5) {
          pos[i] = 14;
        }
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    // 4. Subtle Shimmer in God Rays
    for (let i = 0; i < this.godRayRings.length; i++) {
      this.godRayRings[i].material.opacity = 0.035 + Math.sin(elapsedTime * 1.2 + i) * 0.015;
    }

    // 5. Click-and-Hold Secret Wildlife Glow
    if (this.isHolding) {
      this.holdProgress = Math.min(1, this.holdProgress + delta * 0.8);
    } else {
      this.holdProgress = Math.max(0, this.holdProgress - delta * 1.5);
    }

    if (this.secretAnimalMat) {
      this.secretAnimalMat.opacity = this.holdProgress * 0.95;
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.ForestWorld3D = ForestWorld3D;
