/* ==========================================
   FLAMEGUARD - 3D ROOM SIMULATION (Three.js)
   Interactive Digital Twin synced with ESP32
========================================== */

(function () {
  "use strict";

  let scene, camera, renderer, container;
  let animFrameId = null;
  let isInitialized = false;

  // Orbit camera spherical coordinates
  const camState = {
    theta: 0.72,
    phi: 1.02,
    radius: 11.2,
    targetTheta: 0.72,
    targetPhi: 1.02,
    targetRadius: 11.2,
    targetLook: null,
    currentLook: null,
    isDragging: false,
    lastX: 0,
    lastY: 0
  };

  // Simulation state synced from dashboard.js
  const simState = {
    sensorValue: null,
    threshold: 2000,
    fireDetected: false,
    ledOn: false,
    online: false,
    alarmMode: "AUTO",
    detectLogic: "BELOW"
  };

  // Dynamic 3D scene references
  let fireGroup = null;
  let flameOuter = null;
  let flameMid = null;
  let flameCore = null;
  let fireLight = null;
  let smokeParticles = [];
  let sensorCone = null;
  let sensorConeMat = null;
  let espLedMesh = null;
  let espLedMat = null;
  let beaconDomeMat = null;
  let beaconLight = null;
  let monitorScreenMat = null;
  let ambientLight = null;
  let currentFireIntensity = 0;

  const PRESETS = {
    iso: { theta: 0.72, phi: 1.02, radius: 11.2, look: [0, 1.1, 0] },
    top: { theta: 0.02, phi: 0.22, radius: 12.0, look: [0, 0.5, 0] },
    sensor: { theta: -0.35, phi: 1.18, radius: 6.2, look: [-1.4, 2.0, -1.8] },
    reset: { theta: 0.72, phi: 1.02, radius: 11.2, look: [0, 1.1, 0] }
  };

  function setCameraPreset(name) {
    const preset = PRESETS[name] || PRESETS.iso;
    camState.targetTheta = preset.theta;
    camState.targetPhi = preset.phi;
    camState.targetRadius = preset.radius;
    if (camState.targetLook && preset.look) {
      camState.targetLook.set(preset.look[0], preset.look[1], preset.look[2]);
    }
  }

  function buildRoom() {
    // Floor (Warm Oak / Cream)
    const floorGeo = new THREE.BoxGeometry(8.4, 0.16, 6.8);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xdccab2,
      roughness: 0.78,
      metalness: 0.08
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.set(0, -0.08, 0);
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(8.2, 16, 0x9c6f4e, 0xc9b49a);
    grid.position.y = 0.005;
    scene.add(grid);

    // Walls (Warm Cream & Chocolate Trim)
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xf4eadb,
      roughness: 0.85,
      metalness: 0.04
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x5c3a26,
      roughness: 0.6,
      metalness: 0.15
    });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.8, 0.18), wallMat);
    backWall.position.set(0, 1.9, -3.31);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 6.8), wallMat);
    leftWall.position.set(-4.11, 1.9, 0);
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // Baseboards
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.16, 0.22), trimMat);
    backTrim.position.set(0, 0.08, -3.28);
    scene.add(backTrim);

    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 6.8), trimMat);
    leftTrim.position.set(-4.08, 0.08, 0);
    scene.add(leftTrim);

    // Window on Left Wall
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 1.5, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x0f1b26, roughness: 0.5 })
    );
    winFrame.position.set(-4.01, 2.15, 0.5);
    scene.add(winFrame);

    const winGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 1.32, 2.0),
      new THREE.MeshStandardMaterial({
        color: 0x26758a,
        emissive: 0x103b4a,
        emissiveIntensity: 0.85,
        roughness: 0.2,
        metalness: 0.4
      })
    );
    winGlass.position.set(-3.98, 2.15, 0.5);
    scene.add(winGlass);

    // Workstation Desk (Warm Walnut Brown)
    const deskTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.1, 1.15),
      new THREE.MeshStandardMaterial({ color: 0x73492f, roughness: 0.55, metalness: 0.15 })
    );
    deskTop.position.set(-2.35, 0.92, -2.35);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    scene.add(deskTop);

    const legGeo = new THREE.BoxGeometry(0.08, 0.92, 0.08);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x111c26, metalness: 0.5, roughness: 0.4 });
    [
      [-3.4, 0.46, -2.85],
      [-1.3, 0.46, -2.85],
      [-3.4, 0.46, -1.85],
      [-1.3, 0.46, -1.85]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      scene.add(leg);
    });

    // Monitor on Desk
    const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.12), legMat);
    monStand.position.set(-2.35, 1.1, -2.55);
    scene.add(monStand);

    const monBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.68, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x0e1822, roughness: 0.4, metalness: 0.5 })
    );
    monBody.position.set(-2.35, 1.48, -2.52);
    monBody.castShadow = true;
    scene.add(monBody);

    monitorScreenMat = new THREE.MeshStandardMaterial({
      color: 0x35d0cc,
      emissive: 0x1a7f85,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.58), monitorScreenMat);
    monScreen.position.set(-2.35, 1.48, -2.488);
    scene.add(monScreen);

    // Server / Control Cabinet (Dark Chocolate Brown)
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 2.35, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x452b1d, roughness: 0.5, metalness: 0.3 })
    );
    rack.position.set(3.25, 1.18, -2.55);
    rack.castShadow = true;
    rack.receiveShadow = true;
    scene.add(rack);

    // Rack indicator strips
    for (let i = 0; i < 4; i++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.06, 0.03),
        new THREE.MeshStandardMaterial({
          color: 0xe2a46d,
          emissive: 0xb86b35,
          emissiveIntensity: 0.7
        })
      );
      strip.position.set(3.25, 0.55 + i * 0.45, -2.07);
      scene.add(strip);
    }

    // Hazard / Test Zone Pedestal in Center-Right
    const padOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.12, 0.08, 32),
      new THREE.MeshStandardMaterial({ color: 0x5c3a26, roughness: 0.5, metalness: 0.3 })
    );
    padOuter.position.set(1.1, 0.04, 0.55);
    padOuter.receiveShadow = true;
    scene.add(padOuter);

    const padRing = new THREE.Mesh(
      new THREE.RingGeometry(0.78, 0.92, 32),
      new THREE.MeshBasicMaterial({ color: 0xff9b62, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
    );
    padRing.rotation.x = -Math.PI / 2;
    padRing.position.set(1.1, 0.085, 0.55);
    scene.add(padRing);
  }

  function buildEsp32AndAlarm() {
    // ESP32 + Flame Sensor mounted on Back Wall facing Hazard Pad
    const espGroup = new THREE.Group();
    espGroup.position.set(-0.2, 2.15, -3.14);

    // Mounting plate
    const mount = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.56, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x101c27, roughness: 0.5, metalness: 0.3 })
    );
    espGroup.add(mount);

    // PCB Board
    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.36, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x0f5c5e, roughness: 0.45, metalness: 0.2 })
    );
    pcb.position.z = 0.05;
    espGroup.add(pcb);

    // ESP32 Metallic Shield
    const shield = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.22, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x9fb4c2, roughness: 0.25, metalness: 0.85 })
    );
    shield.position.set(-0.14, 0, 0.08);
    espGroup.add(shield);

    // Flame Sensor IR Diode
    const sensorHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2, metalness: 0.6 })
    );
    sensorHead.rotation.x = Math.PI / 2;
    sensorHead.position.set(0.18, 0.04, 0.11);
    espGroup.add(sensorHead);

    // Onboard GPIO 2 LED
    espLedMat = new THREE.MeshStandardMaterial({
      color: 0x556677,
      emissive: 0x000000,
      emissiveIntensity: 0
    });
    espLedMesh = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), espLedMat);
    espLedMesh.position.set(0.18, -0.1, 0.09);
    espGroup.add(espLedMesh);

    scene.add(espGroup);

    // Sensor Detection Cone pointing from Sensor to Hazard Pad (1.1, 0.4, 0.55)
    const startPos = new THREE.Vector3(-0.02, 2.19, -3.0);
    const endPos = new THREE.Vector3(1.1, 0.35, 0.55);
    const dir = new THREE.Vector3().subVectors(endPos, startPos);
    const length = dir.length();

    const coneGeo = new THREE.ConeGeometry(1.15, length, 24, 1, true);
    coneGeo.translate(0, -length / 2, 0);
    coneGeo.rotateX(Math.PI / 2);

    sensorConeMat = new THREE.MeshBasicMaterial({
      color: 0x35d0cc,
      transparent: true,
      opacity: 0.09,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    sensorCone = new THREE.Mesh(coneGeo, sensorConeMat);
    sensorCone.position.copy(startPos);
    sensorCone.lookAt(endPos);
    scene.add(sensorCone);

    // Wall Alarm Beacon above ESP32
    const beaconBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, 0.1, 20),
      new THREE.MeshStandardMaterial({ color: 0x1b2b38, roughness: 0.4, metalness: 0.6 })
    );
    beaconBase.rotation.x = Math.PI / 2;
    beaconBase.position.set(-0.2, 3.05, -3.16);
    scene.add(beaconBase);

    beaconDomeMat = new THREE.MeshStandardMaterial({
      color: 0x5c2b2b,
      emissive: 0xff3b30,
      emissiveIntensity: 0,
      roughness: 0.2,
      transparent: true,
      opacity: 0.88
    });
    const beaconDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.65),
      beaconDomeMat
    );
    beaconDome.rotation.x = Math.PI / 2;
    beaconDome.position.set(-0.2, 3.05, -3.11);
    scene.add(beaconDome);

    beaconLight = new THREE.PointLight(0xff473d, 0, 10, 1.8);
    beaconLight.position.set(-0.2, 3.05, -2.85);
    scene.add(beaconLight);
  }

  function buildFireSystem() {
    fireGroup = new THREE.Group();
    fireGroup.position.set(1.1, 0.1, 0.55);

    const outerGeo = new THREE.ConeGeometry(0.58, 1.55, 16);
    outerGeo.translate(0, 0.77, 0);
    flameOuter = new THREE.Mesh(
      outerGeo,
      new THREE.MeshBasicMaterial({
        color: 0xff4d1f,
        transparent: true,
        opacity: 0.72
      })
    );
    fireGroup.add(flameOuter);

    const midGeo = new THREE.ConeGeometry(0.38, 1.15, 16);
    midGeo.translate(0, 0.57, 0);
    flameMid = new THREE.Mesh(
      midGeo,
      new THREE.MeshBasicMaterial({
        color: 0xff9a2e,
        transparent: true,
        opacity: 0.86
      })
    );
    fireGroup.add(flameMid);

    const coreGeo = new THREE.ConeGeometry(0.2, 0.72, 12);
    coreGeo.translate(0, 0.36, 0);
    flameCore = new THREE.Mesh(
      coreGeo,
      new THREE.MeshBasicMaterial({
        color: 0xfff3b0,
        transparent: true,
        opacity: 0.95
      })
    );
    fireGroup.add(flameCore);

    fireLight = new THREE.PointLight(0xff7b29, 0, 11, 1.6);
    fireLight.position.set(0, 0.9, 0);
    fireLight.castShadow = true;
    fireGroup.add(fireLight);

    // Rising ember / smoke particles
    const pGeo = new THREE.SphereGeometry(0.055, 8, 8);
    for (let i = 0; i < 24; i++) {
      const isEmber = i % 2 === 0;
      const pMat = new THREE.MeshBasicMaterial({
        color: isEmber ? 0xffae42 : 0x5b6c7a,
        transparent: true,
        opacity: 0
      });
      const p = new THREE.Mesh(pGeo, pMat);
      p.userData = {
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 0.9,
        radius: 0.1 + Math.random() * 0.42,
        height: 0.5 + Math.random() * 2.2,
        isEmber
      };
      fireGroup.add(p);
      smokeParticles.push(p);
    }

    fireGroup.visible = false;
    scene.add(fireGroup);
  }

  function setupLighting() {
    ambientLight = new THREE.AmbientLight(0x7ab4c9, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xd9f4ff, 0.85);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x35d0cc, 0.6, 14);
    rimLight.position.set(-3.5, 2.8, 2.5);
    scene.add(rimLight);
  }

  function bindPointerEvents() {
    const dom = renderer.domElement;

    dom.addEventListener("pointerdown", (e) => {
      camState.isDragging = true;
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    });

    dom.addEventListener("pointermove", (e) => {
      if (!camState.isDragging) return;
      const dx = e.clientX - camState.lastX;
      const dy = e.clientY - camState.lastY;
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;

      camState.targetTheta -= dx * 0.008;
      camState.targetPhi = Math.max(0.2, Math.min(1.45, camState.targetPhi - dy * 0.006));
    });

    dom.addEventListener("pointerup", (e) => {
      camState.isDragging = false;
      try {
        dom.releasePointerCapture(e.pointerId);
      } catch (_) {}
    });

    dom.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        camState.targetRadius = Math.max(4.5, Math.min(17.5, camState.targetRadius + e.deltaY * 0.008));
      },
      { passive: false }
    );
  }

  function handleResize() {
    if (!container || !renderer || !camera) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width <= 0 || height <= 0) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function animate(timeMs) {
    animFrameId = requestAnimationFrame(animate);
    const t = timeMs * 0.001;

    // Smooth camera interpolation
    camState.theta += (camState.targetTheta - camState.theta) * 0.1;
    camState.phi += (camState.targetPhi - camState.phi) * 0.1;
    camState.radius += (camState.targetRadius - camState.radius) * 0.1;
    camState.currentLook.lerp(camState.targetLook, 0.1);

    camera.position.x = camState.currentLook.x + camState.radius * Math.sin(camState.phi) * Math.sin(camState.theta);
    camera.position.y = camState.currentLook.y + camState.radius * Math.cos(camState.phi);
    camera.position.z = camState.currentLook.z + camState.radius * Math.sin(camState.phi) * Math.cos(camState.theta);
    camera.lookAt(camState.currentLook);

    // Calculate target fire intensity (0..1)
    let targetIntensity = 0;
    if (simState.fireDetected && simState.sensorValue !== null) {
      if (simState.detectLogic === "ABOVE") {
        const span = Math.max(1, 4095 - simState.threshold);
        const depth = Math.max(0.35, Math.min(1, (simState.sensorValue - simState.threshold) / span));
        targetIntensity = depth;
      } else {
        const thresh = Math.max(1, simState.threshold);
        const depth = Math.max(0.35, Math.min(1, 1 - simState.sensorValue / thresh));
        targetIntensity = depth;
      }
    }
    currentFireIntensity += (targetIntensity - currentFireIntensity) * 0.16;

    // Update 3D Fire & Particles
    if (fireGroup) {
      if (currentFireIntensity > 0.02) {
        fireGroup.visible = true;
        const flicker = 0.88 + Math.sin(t * 17) * 0.08 + Math.cos(t * 23) * 0.06;
        const s = (0.45 + currentFireIntensity * 0.85) * flicker;

        flameOuter.scale.set(s, s * (0.95 + Math.sin(t * 13) * 0.12), s);
        flameMid.scale.set(s * 0.95, s * (1.0 + Math.cos(t * 19) * 0.14), s * 0.95);
        flameCore.scale.set(s * 0.9, s * (1.05 + Math.sin(t * 29) * 0.12), s * 0.9);
        fireLight.intensity = (1.6 + currentFireIntensity * 2.8) * flicker;

        smokeParticles.forEach((p) => {
          const d = p.userData;
          const progress = ((t * d.speed + d.phase) % 2.2) / 2.2;
          p.position.y = 0.25 + progress * d.height * (0.6 + currentFireIntensity * 0.6);
          p.position.x = Math.sin(t * 2.5 + d.phase) * d.radius * (0.4 + progress);
          p.position.z = Math.cos(t * 2.1 + d.phase) * d.radius * (0.4 + progress);
          const pScale = d.isEmber ? (1 - progress) * 0.9 : 0.7 + progress * 1.4;
          p.scale.setScalar(Math.max(0.05, pScale));
          p.material.opacity = (1 - progress) * (d.isEmber ? 0.85 : 0.35) * Math.min(1, currentFireIntensity * 1.5);
        });
      } else {
        fireGroup.visible = false;
        fireLight.intensity = 0;
      }
    }

    // Update Sensor Cone & Monitor Screen
    if (sensorConeMat) {
      if (simState.fireDetected) {
        sensorConeMat.color.setHex(0xd93829);
        sensorConeMat.opacity = 0.18 + Math.sin(t * 8) * 0.05;
      } else if (simState.online) {
        sensorConeMat.color.setHex(0xb86b35);
        sensorConeMat.opacity = 0.11;
      } else {
        sensorConeMat.color.setHex(0x8c7361);
        sensorConeMat.opacity = 0.05;
      }
    }

    if (monitorScreenMat) {
      if (simState.fireDetected) {
        monitorScreenMat.color.setHex(0xd94538);
        monitorScreenMat.emissive.setHex(0x9e241b);
      } else {
        monitorScreenMat.color.setHex(0x52a878);
        monitorScreenMat.emissive.setHex(0x286342);
      }
    }

    // Update Alarm Beacon & ESP32 Onboard LED
    const alarmFlash = simState.ledOn ? 0.55 + 0.45 * Math.sin(t * 10) : 0;
    if (beaconDomeMat && beaconLight) {
      beaconDomeMat.emissiveIntensity = simState.ledOn ? 0.8 + alarmFlash * 1.4 : 0;
      beaconLight.intensity = simState.ledOn ? 1.0 + alarmFlash * 2.0 : 0;
    }

    if (espLedMat) {
      if (simState.ledOn) {
        espLedMat.color.setHex(0xffe78c);
        espLedMat.emissive.setHex(0xffb833);
        espLedMat.emissiveIntensity = 1.6;
      } else if (simState.online) {
        espLedMat.color.setHex(0x47d6a0);
        espLedMat.emissive.setHex(0x238761);
        espLedMat.emissiveIntensity = 0.5;
      } else {
        espLedMat.color.setHex(0x4b5c69);
        espLedMat.emissiveIntensity = 0;
      }
    }

    renderer.render(scene, camera);
  }

  function init(containerId) {
    if (isInitialized) return;
    container = document.getElementById(containerId);
    if (!container) return;

    if (typeof THREE === "undefined") {
      container.innerHTML =
        '<div class="room3d-fallback">Three.js gagal dimuat. Periksa koneksi internet untuk melihat simulasi 3D.</div>';
      return;
    }

    try {
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0xeadfcd);
      scene.fog = new THREE.FogExp2(0xeadfcd, 0.025);

      const width = container.clientWidth || 640;
      const height = container.clientHeight || 400;

      camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 60);
      camState.targetLook = new THREE.Vector3(0, 1.1, 0);
      camState.currentLook = new THREE.Vector3(0, 1.1, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      container.appendChild(renderer.domElement);

      setupLighting();
      buildRoom();
      buildEsp32AndAlarm();
      buildFireSystem();
      bindPointerEvents();

      window.addEventListener("resize", handleResize);
      if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(handleResize).observe(container);
      }

      isInitialized = true;
      animFrameId = requestAnimationFrame(animate);
    } catch (err) {
      console.error("3D Room init error:", err);
      container.innerHTML =
        '<div class="room3d-fallback">WebGL tidak tersedia pada browser ini.</div>';
    }
  }

  function updateState(data) {
    if (!data) return;
    simState.sensorValue =
      data.sensorValue !== null && data.sensorValue !== undefined
        ? Number(data.sensorValue)
        : null;
    simState.threshold =
      data.threshold !== undefined ? Number(data.threshold) : 2000;
    simState.fireDetected = Boolean(data.fireDetected);
    simState.ledOn = Boolean(data.ledOn);
    simState.online = Boolean(data.online);
    simState.alarmMode = data.alarmMode || "AUTO";
    simState.detectLogic = data.detectLogic || "BELOW";
  }

  window.FlameguardRoom3D = {
    init,
    updateState,
    setCameraPreset
  };
})();
