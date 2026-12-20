import * as THREE from 'three';

const mount = document.getElementById('safetyScene');

if (mount) {
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
    camera.position.set(0, 8.5, 10.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xbde9ff, 0x101827, 2.2));
    const keyLight = new THREE.DirectionalLight(0x8acbff, 3.2);
    keyLight.position.set(-2, 8, 5);
    scene.add(keyLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 24),
      new THREE.MeshStandardMaterial({ color: 0x101b2c, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.16;
    scene.add(ground);

    const grid = new THREE.GridHelper(34, 34, 0x1d526c, 0x173148);
    grid.position.y = -0.145;
    grid.material.transparent = true;
    grid.material.opacity = 0.34;
    scene.add(grid);

    const route = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-8, 0.02, 2.6),
      new THREE.Vector3(-5.4, 0.02, -1.1),
      new THREE.Vector3(-2.2, 0.02, -2.0),
      new THREE.Vector3(0.7, 0.02, 1.55),
      new THREE.Vector3(3.2, 0.02, 1.9),
      new THREE.Vector3(7.5, 0.02, -1.35),
    ]);

    const road = new THREE.Mesh(
      new THREE.TubeGeometry(route, 180, 0.62, 10, false),
      new THREE.MeshStandardMaterial({
        color: 0x293d58,
        emissive: 0x0b1c2b,
        emissiveIntensity: 1.2,
        roughness: 0.78,
        metalness: 0.12,
      })
    );
    scene.add(road);

    const dashGeometry = new THREE.BoxGeometry(0.055, 0.035, 0.27);
    const dashMaterial = new THREE.MeshBasicMaterial({ color: 0x9feafa, transparent: true, opacity: 0.9 });
    const localForward = new THREE.Vector3(0, 0, 1);
    for (let index = 0; index < 38; index += 1) {
      const progress = (index + 0.5) / 38;
      const point = route.getPointAt(progress);
      const tangent = route.getTangentAt(progress).normalize();
      const dash = new THREE.Mesh(dashGeometry, dashMaterial);
      dash.position.copy(point);
      dash.position.y = 0.665;
      dash.quaternion.setFromUnitVectors(localForward, tangent);
      scene.add(dash);
    }

    function addBeacon(progress, color, scale, label) {
      const point = route.getPointAt(progress);
      const group = new THREE.Group();
      group.position.set(point.x, 0.64, point.z);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.05, 0.82 * scale, 10),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2 })
      );
      stem.position.y = 0.42 * scale;
      group.add(stem);

      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.17 * scale, 20, 14),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 3, roughness: 0.24 })
      );
      beacon.position.y = 0.88 * scale;
      group.add(beacon);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.43 * scale, 0.026, 8, 44),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.78 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.025;
      group.add(ring);
      scene.add(group);
      return { group, ring, beacon, label };
    }

    const beacons = [
      addBeacon(0.16, 0x6ee7d2, 0.82, 'Checkpoint A'),
      addBeacon(0.86, 0x62c8ff, 0.72, 'Checkpoint B'),
    ];

    const car = new THREE.Group();
    const carBodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x70e8ee,
      emissive: 0x07535b,
      emissiveIntensity: 1.1,
      metalness: 0.38,
      roughness: 0.26,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.32, 1.3), carBodyMaterial);
    body.position.y = 0.27;
    car.add(body);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.3, 0.64),
      new THREE.MeshStandardMaterial({ color: 0xb5f5ff, emissive: 0x174354, emissiveIntensity: 0.5, metalness: 0.25, roughness: 0.18, transparent: true, opacity: 0.92 })
    );
    cabin.position.set(0, 0.56, -0.04);
    car.add(cabin);

    const wheelGeometry = new THREE.CylinderGeometry(0.15, 0.15, 0.1, 16);
    const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x09111c, roughness: 0.8 });
    for (const x of [-0.37, 0.37]) {
      for (const z of [-0.43, 0.43]) {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.15, z);
        car.add(wheel);
      }
    }

    const incidentMount = document.getElementById('incidentScene');

    if (incidentMount) {
      try {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
        camera.position.set(5.2, 6.8, 8.8);
        camera.lookAt(0, 0.45, 0);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        incidentMount.appendChild(renderer.domElement);

        scene.add(new THREE.HemisphereLight(0xbde9ff, 0x111727, 2.4));
        const keyLight = new THREE.DirectionalLight(0x9bdcff, 3.2);
        keyLight.position.set(-3, 8, 4);
        scene.add(keyLight);

        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(4.5, 4.5, 0.28, 64),
          new THREE.MeshStandardMaterial({ color: 0x15263b, roughness: 0.82, metalness: 0.18 })
        );
        base.position.y = -0.22;
        scene.add(base);

        const road = new THREE.Mesh(
          new THREE.BoxGeometry(8.2, 0.1, 2.65),
          new THREE.MeshStandardMaterial({ color: 0x23374e, roughness: 0.86 })
        );
        road.position.y = -0.025;
        scene.add(road);

        const laneMaterial = new THREE.MeshBasicMaterial({ color: 0x89cce9, transparent: true, opacity: 0.58 });
        for (let index = 0; index < 9; index += 1) {
          const laneMark = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.055), laneMaterial);
          laneMark.position.set(-3.55 + index * 0.9, 0.04, 0);
          scene.add(laneMark);
        }

        const vehicle = new THREE.Group();
        const vehicleBody = new THREE.Mesh(
          new THREE.BoxGeometry(0.92, 0.38, 1.72),
          new THREE.MeshStandardMaterial({ color: 0x57d5df, emissive: 0x07363d, emissiveIntensity: 0.7, metalness: 0.35, roughness: 0.28 })
        );
        vehicleBody.position.y = 0.34;
        vehicle.add(vehicleBody);

        const vehicleCabin = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.34, 0.82),
          new THREE.MeshStandardMaterial({ color: 0xc3f0fa, emissive: 0x153845, emissiveIntensity: 0.4, transparent: true, opacity: 0.92, roughness: 0.2 })
        );
        vehicleCabin.position.set(0, 0.68, -0.08);
        vehicle.add(vehicleCabin);

        const wheelGeometry = new THREE.CylinderGeometry(0.19, 0.19, 0.13, 18);
        const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x080e17, roughness: 0.9 });
        for (const x of [-0.48, 0.48]) {
          for (const z of [-0.58, 0.58]) {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(x, 0.2, z);
            vehicle.add(wheel);
          }
        }
        vehicle.position.set(-1.55, 0.03, 0);
        vehicle.rotation.y = Math.PI / 2;
        scene.add(vehicle);

        const impact = new THREE.Group();
        impact.position.set(1.7, 0.04, 0);
        const impactStem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.055, 0.72, 12),
          new THREE.MeshStandardMaterial({ color: 0xff546b, emissive: 0xff2849, emissiveIntensity: 2 })
        );
        impactStem.position.y = 0.39;
        impact.add(impactStem);

        const impactBeacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.19, 20, 16),
          new THREE.MeshStandardMaterial({ color: 0xff6477, emissive: 0xff213f, emissiveIntensity: 3, roughness: 0.2 })
        );
        impactBeacon.position.y = 0.82;
        impact.add(impactBeacon);

        const impactRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.42, 0.035, 10, 48),
          new THREE.MeshBasicMaterial({ color: 0xff526b, transparent: true, opacity: 0.9 })
        );
        impactRing.rotation.x = -Math.PI / 2;
        impactRing.position.y = 0.04;
        impact.add(impactRing);
        scene.add(impact);

        const responseLineGeometry = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-0.55, 0.07, 0),
          new THREE.Vector3(1.15, 0.07, 0),
        ]);
        const responseLine = new THREE.Line(
          responseLineGeometry,
          new THREE.LineDashedMaterial({ color: 0x83e9ed, dashSize: 0.22, gapSize: 0.13, transparent: true, opacity: 0.9 })
        );
        responseLine.computeLineDistances();
        responseLine.visible = false;
        scene.add(responseLine);

        const severityColors = {
          Critical: 0xff526b,
          Major: 0xffbd63,
          Minor: 0x65e3b2,
        };
        const badge = document.getElementById('incidentBadge');
        let active = false;
        let severity = document.getElementById('sev').value;
        let elapsed = 0;
        let frameId = 0;
        let inView = false;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const timer = new THREE.Timer();
        timer.connect(document);

        function render() {
          renderer.render(scene, camera);
        }

        function resize() {
          const { width, height } = incidentMount.getBoundingClientRect();
          if (!width || !height) return;
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          renderer.setSize(width, height, false);
          render();
        }

        function animate(timestamp) {
          if (!inView || reducedMotion.matches) {
            frameId = 0;
            render();
            return;
          }
          frameId = window.requestAnimationFrame(animate);
          timer.update(timestamp);
          const delta = Math.min(timer.getDelta(), 0.05);
          elapsed += delta;
          if (active) {
            impactRing.scale.setScalar(1 + Math.sin(elapsed * 4.2) * 0.18);
            impactRing.material.opacity = 0.56 + (Math.sin(elapsed * 4.2) + 1) * 0.2;
            impactBeacon.material.emissiveIntensity = 2 + (Math.sin(elapsed * 4.2) + 1) * 1.5;
            vehicle.rotation.y = Math.PI / 2 + Math.sin(elapsed * 1.4) * 0.035;
          } else {
            vehicle.rotation.y = Math.PI / 2 + Math.sin(elapsed * 0.45) * 0.018;
          }
          render();
        }

        function startAnimation() {
          if (frameId || !inView || reducedMotion.matches) return;
          timer.reset();
          frameId = window.requestAnimationFrame(animate);
        }

        function handlePreview(event) {
          severity = event.detail?.severity || severity;
          active = event.detail?.action === 'impact' || event.detail?.action === 'saved' || active;
          const color = severityColors[severity] || severityColors.Critical;
          impactBeacon.material.color.setHex(color);
          impactBeacon.material.emissive.setHex(color);
          impactStem.material.color.setHex(color);
          impactStem.material.emissive.setHex(color);
          impactRing.material.color.setHex(color);
          responseLine.material.color.setHex(color);
          responseLine.visible = active;
          badge.className = `incident-status severity-${severity.toLowerCase()}`;
          if (event.detail?.action === 'impact') {
            elapsed = 0;
            vehicle.position.x = -1.55;
          }
          render();
        }

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(incidentMount);
        const visibilityObserver = new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          if (inView) {
            resize();
            startAnimation();
          } else if (frameId) {
            window.cancelAnimationFrame(frameId);
            frameId = 0;
          }
        });
        visibilityObserver.observe(incidentMount);
        window.addEventListener('suraksha:incident-preview', handlePreview);
        reducedMotion.addEventListener('change', startAnimation);
        resize();
        render();

        window.addEventListener('pagehide', () => {
          if (frameId) window.cancelAnimationFrame(frameId);
          resizeObserver.disconnect();
          visibilityObserver.disconnect();
          reducedMotion.removeEventListener('change', startAnimation);
          window.removeEventListener('suraksha:incident-preview', handlePreview);
          timer.dispose();
          renderer.dispose();
        }, { once: true });
      } catch (error) {
        console.warn('Three.js incident preview could not be initialized.', error);
        incidentMount.classList.add('scene-unavailable');
      }
    }
    car.position.copy(route.getPointAt(0.48));
    car.position.y = 0.64;
    scene.add(car);

    const starPositions = [];
    for (let index = 0; index < 100; index += 1) {
      const angle = index * 2.399;
      const radius = 3 + (index % 17) * 0.47;
      starPositions.push(Math.cos(angle) * radius, 1.1 + (index % 6) * 0.35, Math.sin(angle) * radius * 0.6);
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({ color: 0x73c9ef, size: 0.035, transparent: true, opacity: 0.56 })
    );
    scene.add(stars);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = renderer.domElement;
    const status = document.getElementById('sceneStatus');
    const pauseButton = document.getElementById('scenePause');
    const resetButton = document.getElementById('sceneReset');
    const progressBar = document.querySelector('.scene-progress');
    const progressFill = document.getElementById('sceneProgress');
    const projectedPosition = new THREE.Vector3();
    const initialCamera = { yaw: 0, pitch: 0.68, distance: 13.5 };
    const orbit = { ...initialCamera };
    let isPlaying = true;
    let selectedCheckpoint = -1;
    let hoveredCheckpoint = -1;
    let activePointer = null;
    let pointerMoved = false;

    function updateCamera() {
      const horizontalDistance = orbit.distance * Math.cos(orbit.pitch);
      camera.position.set(
        Math.sin(orbit.yaw) * horizontalDistance,
        Math.sin(orbit.pitch) * orbit.distance,
        Math.cos(orbit.yaw) * horizontalDistance
      );
      camera.lookAt(0, 0, 0);
    }

    function setProgress(progress) {
      const percent = Math.round(progress * 100);
      progressFill.style.width = `${percent}%`;
      progressBar.setAttribute('aria-valuenow', String(percent));
    }

    function selectCheckpoint(index) {
      const checkpoint = beacons[index];
      if (!checkpoint) return;
      selectedCheckpoint = index;
      status.textContent = `${checkpoint.label} selected — conceptual demo marker only; no live data.`;
      document.querySelectorAll('[data-checkpoint]').forEach((button) => {
        button.setAttribute('aria-pressed', String(Number(button.dataset.checkpoint) === index));
      });
    }

    function getCheckpointAt(event) {
      const bounds = canvas.getBoundingClientRect();
      camera.updateMatrixWorld();
      scene.updateMatrixWorld(true);
      let closestCheckpoint = -1;
      let closestDistance = 42;
      beacons.forEach(({ beacon }, index) => {
        beacon.getWorldPosition(projectedPosition).project(camera);
        if (projectedPosition.z < -1 || projectedPosition.z > 1) return;
        const x = bounds.left + (projectedPosition.x * 0.5 + 0.5) * bounds.width;
        const y = bounds.top + (-projectedPosition.y * 0.5 + 0.5) * bounds.height;
        const distance = Math.hypot(event.clientX - x, event.clientY - y);
        if (distance < closestDistance) {
          closestCheckpoint = index;
          closestDistance = distance;
        }
      });
      return closestCheckpoint;
    }

    function onPointerDown(event) {
      if (event.button !== 0) return;
      activePointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      pointerMoved = false;
      canvas.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event) {
      if (activePointer?.id === event.pointerId) {
        const deltaX = event.clientX - activePointer.x;
        const deltaY = event.clientY - activePointer.y;
        if (Math.abs(deltaX) + Math.abs(deltaY) > 3) pointerMoved = true;
        if (pointerMoved) {
          orbit.yaw -= deltaX * 0.006;
          orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + deltaY * 0.004, 0.28, 1.18);
          activePointer.x = event.clientX;
          activePointer.y = event.clientY;
          updateCamera();
        }
        return;
      }

      const checkpoint = getCheckpointAt(event);
      hoveredCheckpoint = checkpoint;
      canvas.style.cursor = checkpoint >= 0 ? 'pointer' : 'grab';
    }

    function onPointerUp(event) {
      if (activePointer?.id !== event.pointerId) return;
      if (!pointerMoved) {
        const checkpoint = getCheckpointAt(event);
        if (checkpoint >= 0) selectCheckpoint(checkpoint);
      }
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      activePointer = null;
      pointerMoved = false;
    }

    function onWheel(event) {
      event.preventDefault();
      orbit.distance = THREE.MathUtils.clamp(orbit.distance + event.deltaY * 0.008, 9.5, 20);
      updateCamera();
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    document.querySelectorAll('[data-checkpoint]').forEach((button) => {
      button.addEventListener('click', () => selectCheckpoint(Number(button.dataset.checkpoint)));
    });

    function togglePlayback() {
      isPlaying = !isPlaying;
      pauseButton.textContent = isPlaying ? 'Pause route' : 'Resume route';
      pauseButton.setAttribute('aria-pressed', String(!isPlaying));
      status.textContent = isPlaying ? 'Route simulation running' : 'Route simulation paused';
    }

    function resetView() {
      Object.assign(orbit, initialCamera);
      selectedCheckpoint = -1;
      hoveredCheckpoint = -1;
      document.querySelectorAll('[data-checkpoint]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
      status.textContent = isPlaying ? 'Route simulation running' : 'Route simulation paused';
      updateCamera();
    }

    pauseButton.addEventListener('click', togglePlayback);
    resetButton.addEventListener('click', resetView);
    updateCamera();

    function resize() {
      const { width, height } = mount.getBoundingClientRect();
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderer.render(scene, camera);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();

    let frameId = 0;
    let elapsed = 0;
    const timer = new THREE.Timer();
    timer.connect(document);
    function renderFrame(timestamp) {
      frameId = window.requestAnimationFrame(renderFrame);
      timer.update(timestamp);
      const delta = Math.min(timer.getDelta(), 0.05);
      if (isPlaying) {
        elapsed += delta;
        const progress = (0.48 + elapsed * 0.035) % 1;
        const position = route.getPointAt(progress);
        const tangent = route.getTangentAt(progress).normalize();
        car.position.set(position.x, 0.64, position.z);
        car.rotation.y = Math.atan2(tangent.x, tangent.z);
        setProgress(progress);
      }
      beacons.forEach(({ ring, beacon }, index) => {
        const pulse = 1 + Math.sin(elapsed * 2.2 + index) * 0.12;
        const selectedScale = selectedCheckpoint === index ? 1.22 : hoveredCheckpoint === index ? 1.12 : 1;
        ring.scale.setScalar(pulse * selectedScale);
        ring.material.opacity = selectedCheckpoint === index ? 1 : 0.48 + (pulse - 0.88) * 1.1;
        beacon.material.emissiveIntensity = 1.7 + (pulse - 0.88) * 2;
      });
      stars.rotation.y = elapsed * 0.009;
      renderer.render(scene, camera);
    }

    if (reducedMotion.matches) {
      renderer.render(scene, camera);
    } else {
      renderFrame();
    }

    const onMotionPreferenceChange = (event) => {
      window.cancelAnimationFrame(frameId);
      timer.reset();
      if (event.matches) {
        renderer.render(scene, camera);
      } else {
        renderFrame();
      }
    };
    reducedMotion.addEventListener('change', onMotionPreferenceChange);
    window.addEventListener('pagehide', () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      reducedMotion.removeEventListener('change', onMotionPreferenceChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      pauseButton.removeEventListener('click', togglePlayback);
      resetButton.removeEventListener('click', resetView);
      timer.dispose();
      renderer.dispose();
    }, { once: true });
  } catch (error) {
    console.warn('Three.js safety visualization could not be initialized.', error);
    mount.classList.add('scene-unavailable');
  }
}
