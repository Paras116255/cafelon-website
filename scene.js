/* Cafelon — home page 3D scene (Three.js)
   A ceramic cup with latte art, rising steam and floating coffee beans.
   Scrolling moves the cup through the page: hero → café (look into the cup)
   → salon (beans turn into pearls) → fades out. */
(async () => {
  const canvas = document.getElementById("scene");
  if (!canvas) return;
  const root = document.documentElement;
  const done = (ok) => {
    root.classList.add(ok ? "scene-ready" : "no-webgl");
    window.__sceneDone = true;
    window.dispatchEvent(new Event("scene:done"));
  };

  let THREE, RoomEnvironment, renderer;
  try {
    THREE = await import("three");
    ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js"));
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    console.warn("3D scene unavailable:", e);
    return done(false);
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mobile = innerWidth < 768;

  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0.4, 9);

  const key = new THREE.DirectionalLight(0xffdcb4, 2.4);
  key.position.set(4, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb48a, 1.4);
  rim.position.set(-5, 2, -4);
  scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));

  /* ---------------- Cup ---------------- */
  const cup = new THREE.Group();
  const inner = new THREE.Group();
  inner.position.y = -0.72;
  cup.add(inner);
  scene.add(cup);

  const ceramic = new THREE.MeshPhysicalMaterial({
    color: 0xf3ece2, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide,
  });
  const V = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));

  const body = new THREE.Mesh(new THREE.LatheGeometry(V([
    [0, 0.05], [0.52, 0.05], [0.58, 0.09], [0.56, 0.17], [0.7, 0.33], [0.88, 0.77], [0.99, 1.23],
    [1.02, 1.38], [0.995, 1.42], [0.965, 1.38], [0.935, 1.23], [0.83, 0.79], [0.66, 0.39], [0.4, 0.32], [0, 0.31],
  ]), 96), ceramic);
  inner.add(body);

  const saucer = new THREE.Mesh(new THREE.LatheGeometry(V([
    [0, 0], [0.7, 0], [1.35, 0.1], [1.55, 0.2], [1.57, 0.24], [1.5, 0.23], [1.3, 0.14], [0.72, 0.06], [0, 0.06],
  ]), 96), ceramic);
  inner.add(saucer);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.075, 20, 48, Math.PI * 1.4), ceramic);
  handle.rotation.z = -Math.PI * 0.7;
  handle.position.set(0.98, 0.77, 0);
  inner.add(handle);

  // Latte art, painted on a canvas
  const tex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(256, 256, 0, 256, 256, 256);
    grad.addColorStop(0, "#5e3218");
    grad.addColorStop(0.72, "#4a2410");
    grad.addColorStop(0.9, "#7a4a26");
    grad.addColorStop(1, "#24110a");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    const milk = "rgba(238,222,200,0.95)";
    const coffee = "#55290f";
    const heart = (cx, cy, s, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(cx, cy + s * 0.95);
      g.bezierCurveTo(cx - s * 1.45, cy + s * 0.1, cx - s * 0.85, cy - s * 1.05, cx, cy - s * 0.38);
      g.bezierCurveTo(cx + s * 0.85, cy - s * 1.05, cx + s * 1.45, cy + s * 0.1, cx, cy + s * 0.95);
      g.fill();
    };
    if ("filter" in g) g.filter = "blur(2px)";
    heart(256, 262, 150, milk);
    heart(256, 276, 112, coffee);
    heart(256, 288, 78, milk);
    heart(256, 298, 44, coffee);
    heart(256, 306, 20, milk);
    g.strokeStyle = coffee;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(256, 80);
    g.lineTo(256, 430);
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  })();
  const coffeeTop = new THREE.Mesh(
    new THREE.CircleGeometry(0.915, 64),
    new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, clearcoat: 0.4, envMapIntensity: 0.3 })
  );
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.rotation.z = Math.PI / 2; // heart points away from the handle
  coffeeTop.position.y = 1.17;
  inner.add(coffeeTop);

  // Steam: soft particles rising out of the cup
  const STEAM = mobile ? 50 : 90;
  const steamGeo = new THREE.BufferGeometry();
  const seeds = new Float32Array(STEAM * 3);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  steamGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(STEAM * 3), 3));
  steamGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
  const steamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 }, uPixel: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute vec3 aSeed; uniform float uTime; uniform float uPixel; varying float vAlpha;
      void main() {
        float t = fract(uTime * 0.11 * (0.6 + aSeed.y * 0.6) + aSeed.x);
        vec3 p = vec3((aSeed.z - 0.5) * 0.9, 1.3 + t * 2.6, (aSeed.x - 0.5) * 0.9);
        p.x += sin(t * 6.0 + aSeed.y * 12.0) * 0.3 * t;
        p.z += cos(t * 5.0 + aSeed.z * 9.0) * 0.25 * t;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (70.0 + t * 160.0) * uPixel / -mv.z;
        vAlpha = smoothstep(0.0, 0.15, t) * (1.0 - smoothstep(0.45, 1.0, t));
      }`,
    fragmentShader: `
      uniform float uOpacity; varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vAlpha * 0.17 * uOpacity;
        gl_FragColor = vec4(1.0, 0.97, 0.93, a);
      }`,
  });
  const steam = new THREE.Points(steamGeo, steamMat);
  steam.frustumCulled = false;
  inner.add(steam);

  /* ---------------- Beans & pearls ---------------- */
  const beanGeo = (() => {
    const g = new THREE.SphereGeometry(1, 32, 24);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      let { x, y, z } = v;
      if (z > 0) {
        z *= 0.55; // flat side
        const off = x - 0.1 * Math.sin(y * 2.4); // S-shaped crease
        z -= 0.42 * Math.exp(-(off * off) / 0.012) * Math.sqrt(Math.max(0, 1 - y * y));
      }
      p.setXYZ(i, x * 0.7, y, z * 0.62);
    }
    g.computeVertexNormals();
    g.scale(0.2, 0.2, 0.2);
    return g;
  })();
  const COUNT = mobile ? 26 : 46;
  const beans = new THREE.InstancedMesh(beanGeo, new THREE.MeshPhysicalMaterial({ color: 0x4b2714, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.4 }), COUNT);
  const pearls = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 32, 20),
    new THREE.MeshPhysicalMaterial({ color: 0xf8e4dc, roughness: 0.12, metalness: 0.1, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [200, 600] }),
    COUNT
  );
  beans.frustumCulled = pearls.frustumCulled = false;
  scene.add(beans, pearls);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const items = Array.from({ length: COUNT }, () => {
    const r = rnd(2.4, 6.2);
    const th = rnd(0, Math.PI * 2);
    return {
      r, th, y: rnd(-2.8, 2.8), zOff: rnd(-5, -1.2),
      rot: new THREE.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6)),
      spin: new THREE.Vector3(rnd(-0.6, 0.6), rnd(-0.6, 0.6), rnd(-0.4, 0.4)),
      ph: rnd(0, 10), fs: rnd(0.4, 0.9), dir: Math.random() < 0.5 ? -1 : 1,
      s: rnd(0.6, 1.05), ps: rnd(0.06, 0.2),
    };
  });

  /* ---------------- Scroll keyframes ---------------- */
  const KF = () => ({
    // ox = horizontal centre of the bean/pearl swarm (kept away from the text column)
    hero:  mobile ? { cx: 0, cy: 0.15, rx: 0.42, sc: 0.56, spread: 0.8, ox: 0, beans: 1, pearls: 0, steam: 1 }
                  : { cx: 2.4, cy: 0.25, rx: 0.4, sc: 0.88, spread: 0.85, ox: 1.6, beans: 1, pearls: 0, steam: 1 },
    cafe:  mobile ? { cx: 0, cy: 1.35, rx: 1.15, sc: 0.72, spread: 1.1, ox: 0, beans: 1, pearls: 0, steam: 0.6 }
                  : { cx: -1.95, cy: -0.2, rx: 1.12, sc: 1.2, spread: 0.75, ox: -2.4, beans: 1, pearls: 0, steam: 0.6 },
    salon: mobile ? { cx: 0, cy: -4.6, rx: 0.2, sc: 0.5, spread: 0.75, ox: 0, beans: 0, pearls: 1, steam: 0 }
                  : { cx: 2.4, cy: -4.6, rx: 0.2, sc: 0.6, spread: 0.62, ox: 2.9, beans: 0, pearls: 1, steam: 0 },
  });
  let K = KF();
  const S = { ...K.hero, fade: 1 }; // smoothed current state
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const secCafe = document.getElementById("chapter-cafe");
  const secSalon = document.getElementById("chapter-salon");
  const secEnd = document.getElementById("ritual");
  // progress of a section from "top at bottom of screen" to "top at top"
  const prog = (el) => (el ? clamp01(1 - el.getBoundingClientRect().top / innerHeight) : 0);

  const target = () => {
    const p1 = ease(prog(secCafe));
    const p2 = ease(prog(secSalon));
    const t = {};
    for (const k in K.hero) t[k] = lerp(lerp(K.hero[k], K.cafe[k], p1), K.salon[k], p2);
    t.fade = secEnd ? 1 - clamp01((1 - secEnd.getBoundingClientRect().top / innerHeight) * 1.6) : 1;
    return t;
  };

  /* ---------------- Interaction ---------------- */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener("pointermove", (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  let lastY = scrollY, vel = 0;

  addEventListener("resize", () => {
    mobile = innerWidth < 768;
    K = KF();
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  });

  /* ---------------- Loop ---------------- */
  const dummy = new THREE.Object3D();
  const clock = new THREE.Clock();
  let spinY = -0.6;
  let visible = true;
  document.addEventListener("visibilitychange", () => (visible = !document.hidden));

  const frame = () => {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    const T = target();
    const k = 1 - Math.pow(0.002, dt); // frame-rate independent damping
    for (const key in T) S[key] = lerp(S[key], T[key], k);

    if (fadeControlled) canvas.style.opacity = S.fade.toFixed(3);
    if (S.fade < 0.01) return; // scene has faded out; skip rendering

    vel = lerp(vel, scrollY - lastY, 0.1);
    lastY = scrollY;
    mouse.sx = lerp(mouse.sx, mouse.x, 0.05);
    mouse.sy = lerp(mouse.sy, mouse.y, 0.05);

    if (!reduced) spinY += dt * 0.25 + vel * 0.002;
    cup.position.set(S.cx, S.cy, 0);
    cup.scale.setScalar(S.sc);
    cup.rotation.set(S.rx + mouse.sy * 0.08, spinY, -mouse.sx * 0.06);
    steamMat.uniforms.uTime.value = reduced ? 3 : time;
    steamMat.uniforms.uOpacity.value = S.steam;
    steam.visible = S.steam > 0.02;

    camera.position.x = mouse.sx * 0.35;
    camera.position.y = 0.4 - mouse.sy * 0.25;
    camera.lookAt(0, 0, 0);

    const orbit = reduced ? 0 : time * 0.035;
    const scrollTwist = scrollY * 0.0004;
    for (let i = 0; i < COUNT; i++) {
      const d = items[i];
      const th = d.th + (orbit + scrollTwist) * d.dir;
      const r = d.r * S.spread;
      const bob = reduced ? 0 : Math.sin(time * d.fs + d.ph) * 0.22;
      dummy.position.set(Math.cos(th) * r + S.ox, d.y * S.spread + bob, Math.sin(th) * r * 0.35 + d.zOff);
      dummy.rotation.set(d.rot.x + time * d.spin.x, d.rot.y + time * d.spin.y, d.rot.z + time * d.spin.z);

      dummy.scale.setScalar(d.s * S.beans);
      dummy.updateMatrix();
      beans.setMatrixAt(i, dummy.matrix);

      dummy.position.y += 0.4 * (1 - S.pearls); // pearls drift up as they appear
      dummy.scale.setScalar(d.ps * S.pearls);
      dummy.updateMatrix();
      pearls.setMatrixAt(i, dummy.matrix);
    }
    beans.instanceMatrix.needsUpdate = true;
    pearls.instanceMatrix.needsUpdate = true;
    beans.visible = S.beans > 0.01;
    pearls.visible = S.pearls > 0.01;

    renderer.render(scene, camera);
  };

  // After the CSS fade-in, scroll position drives the canvas opacity directly
  let fadeControlled = false;
  setTimeout(() => {
    canvas.style.transition = "none";
    fadeControlled = true;
  }, 1400);

  renderer.compile(scene, camera);
  frame();
  requestAnimationFrame(() => done(true));
})();
