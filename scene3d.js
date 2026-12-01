class TerminalScene3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1324);
    this.scene.fog = new THREE.FogExp2(0x0b1324, 0.0045);

    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 520;

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(48, 36, 52);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(0, 3, 0);

    this.tankLiquids = [];
    this.flowPulses = [];
    this.queueShips = [];

    this._initLights();
    this._buildEnvironment();
    this._buildJettyAndTanker();
    this._buildPumpAndPipes();
    this._buildStorageTanks();

    window.addEventListener("resize", () => this.onResize());
  }

  _initLights() {
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.7);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    dirLight.position.set(40, 60, 30);
    dirLight.castShadow = true;
    this.scene.add(dirLight);
  }

  _buildEnvironment() {
    // Sea surface
    const seaGeo = new THREE.PlaneGeometry(240, 240);
    const seaMat = new THREE.MeshStandardMaterial({
      color: 0x0369a1,
      roughness: 0.35,
      metalness: 0.2
    });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(-40, 0, 0);
    this.scene.add(sea);

    // Shore / Terminal land
    const landGeo = new THREE.BoxGeometry(110, 2.2, 160);
    const landMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const land = new THREE.Mesh(landGeo, landMat);
    land.position.set(35, 0.9, 0);
    land.receiveShadow = true;
    this.scene.add(land);
  }

  _buildJettyAndTanker() {
    // Jetty pier extending into water
    const pierGeo = new THREE.BoxGeometry(34, 1.2, 8);
    const pierMat = new THREE.MeshStandardMaterial({ color: 0x64748b });
    const pier = new THREE.Mesh(pierGeo, pierMat);
    pier.position.set(-22, 1.8, 0);
    this.scene.add(pier);

    // Loading manifold tower
    const towerGeo = new THREE.BoxGeometry(2.5, 6, 2.5);
    const towerMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b });
    const tower = new THREE.Mesh(towerGeo, towerMat);
    tower.position.set(-34, 5, 0);
    this.scene.add(tower);

    // Berthed Tanker Ship
    this.berthedTanker = this._createShipMesh(0xdc2626);
    this.berthedTanker.position.set(-43, 1.5, 0);
    this.scene.add(this.berthedTanker);

    // Queue ships waiting offshore
    for (let i = 0; i < 3; i++) {
      const qShip = this._createShipMesh(0x475569);
      qShip.position.set(-64 - i * 16, 1.5, -14 - i * 12);
      qShip.visible = false;
      this.scene.add(qShip);
      this.queueShips.push(qShip);
    }
  }

  _createShipMesh(hullColor) {
    const group = new THREE.Group();
    const hullGeo = new THREE.BoxGeometry(7, 3.2, 24);
    const hullMat = new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.5 });
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.position.y = 1.2;
    group.add(hull);

    const bridgeGeo = new THREE.BoxGeometry(5.5, 4.5, 4.5);
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
    const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
    bridge.position.set(0, 4.5, -7.5);
    group.add(bridge);

    return group;
  }

  _buildPumpAndPipes() {
    // Booster Pump Station
    const pumpBase = new THREE.Mesh(
      new THREE.BoxGeometry(6, 3.5, 6),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    pumpBase.position.set(-2, 3.7, 0);
    this.scene.add(pumpBase);

    this.pumpBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669 })
    );
    this.pumpBeacon.position.set(-2, 6.2, 0);
    this.scene.add(this.pumpBeacon);

    // Main pipeline from jetty to manifold
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.3 });
    const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 52, 16), pipeMat);
    mainPipe.rotation.z = Math.PI / 2;
    mainPipe.position.set(-8, 2.8, 0);
    this.scene.add(mainPipe);

    // Animated fluid flow pulses inside pipeline
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    for (let i = 0; i < 8; i++) {
      const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), pulseMat);
      pulse.position.set(-34 + i * 6.5, 2.8, 0);
      this.scene.add(pulse);
      this.flowPulses.push(pulse);
    }
  }

  _buildStorageTanks() {
    const tankPositions = [
      [24, -14],
      [24, 14],
      [44, -14],
      [44, 14]
    ];

    const shellMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.32,
      roughness: 0.2
    });

    const liquidMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0x78350f,
      roughness: 0.3
    });

    tankPositions.forEach(([x, z]) => {
      const radius = 6.5;
      const height = 12;

      const shell = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 32), shellMat);
      shell.position.set(x, 2 + height / 2, z);
      this.scene.add(shell);

      const liquidGeo = new THREE.CylinderGeometry(radius - 0.2, radius - 0.2, height, 32);
      const liquid = new THREE.Mesh(liquidGeo, liquidMat);
      liquid.position.set(x, 2, z);
      this.scene.add(liquid);
      this.tankLiquids.push({ mesh: liquid, maxHeight: height, baseY: 2 });
    });
  }

  setCameraPreset(preset) {
    const presets = {
      overview: { pos: [48, 36, 52], target: [0, 3, 0] },
      jetty: { pos: [-55, 18, 28], target: [-36, 3, 0] },
      pump: { pos: [-2, 16, 20], target: [-2, 3, 0] },
      tanks: { pos: [58, 24, 34], target: [34, 6, 0] }
    };
    const p = presets[preset] || presets.overview;
    this.camera.position.set(...p.pos);
    this.controls.target.set(...p.target);
    this.controls.update();
  }

  updateVisuals(state, dt) {
    // Update tank fluid levels
    const ratio = Math.max(0.03, Math.min(1, state.tankLevelPct / 100));
    this.tankLiquids.forEach((t) => {
      const h = t.maxHeight * ratio;
      t.mesh.scale.y = ratio;
      t.mesh.position.y = t.baseY + h / 2;
    });

    // Update queue ship visibility
    const visibleQueue = Math.min(3, Math.round(state.lq));
    this.queueShips.forEach((ship, idx) => {
      ship.visible = idx < visibleQueue;
      if (ship.visible) {
        ship.position.y = 1.5 + Math.sin(performance.now() * 0.002 + idx) * 0.15;
      }
    });

    // Gentle bobbing for berthed tanker
    this.berthedTanker.position.y = 1.5 + Math.sin(performance.now() * 0.0025) * 0.12;

    // Pump beacon color based on bottleneck status
    if (state.status === "danger") {
      this.pumpBeacon.material.color.setHex(0xef4444);
      this.pumpBeacon.material.emissive.setHex(0x991b1b);
    } else if (state.status === "warn") {
      this.pumpBeacon.material.color.setHex(0xf59e0b);
      this.pumpBeacon.material.emissive.setHex(0x92400e);
    } else {
      this.pumpBeacon.material.color.setHex(0x10b981);
      this.pumpBeacon.material.emissive.setHex(0x059669);
    }

    // Animate pipeline flow pulses
    const speed = state.isRunning ? (state.jettyPumpRate / 450) * 14 : 0;
    this.flowPulses.forEach((p) => {
      p.position.x += speed * dt;
      if (p.position.x > 18) p.position.x = -34;
    });

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 520;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
}
