import { storyObjects } from "./StoryObjects";
import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
import { Pause, Play, Rotate3d, Layers } from "lucide-react";
const tau = Math.PI * 2;
function texture(top) {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d");
  g.translate(512, 512);
  const bg = g.createLinearGradient(-500, -500, 500, 500);
  ["#9484ff", "#311c92", "#11083b", "#5435cf", "#170e4f"].forEach((col, i) =>
    bg.addColorStop(i / 4, col),
  );
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(-512, -512, 1024, 1024, 95);
  g.fill();
  g.strokeStyle = "#bdafff";
  g.lineWidth = 2;
  for (let k = 0; k < 4; k++) {
    g.rotate(Math.PI / 2);
    for (let i = -15; i <= 15; i++) {
      const x = i * 26,
        y = top ? 290 : 80;
      g.globalAlpha = 0.19 + 0.46 * Math.sin(i * 13) ** 2;
      g.beginPath();
      g.moveTo(x, 490);
      g.lineTo(x, 419 - Math.abs(i) * 4);
      g.lineTo(x * 0.82, 351 - Math.abs(i) * 4);
      g.lineTo(x * 0.82, y);
      g.stroke();
      g.fillStyle = "#e6e6ff";
      g.fillRect(x * 0.82 - 3, y - 3, 6, 6);
    }
  }
  g.globalAlpha = 1;
  for (let d of [507, 495, 465, top ? 274 : 214]) {
    g.beginPath();
    g.roundRect(-d, -d, 2 * d, 2 * d, d * 0.176);
    g.lineWidth = d === 507 ? 9 : 2;
    g.strokeStyle = d === 507 ? "#f6ecff" : "#aca0ff";
    g.stroke();
  }
  if (top) {
    g.rotate(0.73);
    g.shadowBlur = 42;
    g.shadowColor = "#ac83ff";
    g.fillStyle = "white";
    const mark = new Path2D(
      "M-185 -132H-96L0 41L96 -132H185L15 168H-15Z M-56 -132H56L0 -30Z",
    );
    g.fill(mark);
    g.fill(mark);
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function build(host, options) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  host.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 80);
  camera.position.set(0, 6, 10);
  camera.lookAt(0, 0, 0);
  const stack = new T.Group();
  scene.add(stack);
  const tex = [texture(false), texture(true)];
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d"),
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  ["#fffcff", "#ab72ffad", "#601fff33", "#5200ff00"].forEach((color, i) =>
    grad.addColorStop([0, 0.11, 0.47, 1][i], color),
  );
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const light = new T.CanvasTexture(c);
  function glow(parent, x, y, z, size, opacity) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: light,
        transparent: true,
        blending: T.AdditiveBlending,
        opacity,
        depthWrite: false,
      }),
    );
    s.position.set(x, y, z);
    s.scale.set(size, size, 1);
    parent.add(s);
    return s;
  }
  function mesh(p, geo, mat, y) {
    const o = new T.Mesh(geo, mat);
    o.position.y = y;
    p.add(o);
    return o;
  }
  const mat = (color) => new T.MeshBasicMaterial({ color });
  const shape = new T.Shape(),
    a = 1.87,
    r = 0.32;
  shape.moveTo(-a + r, -a);
  shape.lineTo(a - r, -a);
  shape.quadraticCurveTo(a, -a, a, -a + r);
  shape.lineTo(a, a - r);
  shape.quadraticCurveTo(a, a, a - r, a);
  shape.lineTo(-a + r, a);
  shape.quadraticCurveTo(-a, a, -a, a - r);
  shape.lineTo(-a, -a + r);
  shape.quadraticCurveTo(-a, -a, -a + r, -a);
  const plate = new T.ExtrudeGeometry(shape, {
    depth: 0.21,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 3,
  });
  plate.rotateX(-Math.PI / 2);
  const rim = new T.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: false,
  });
  rim.rotateX(-Math.PI / 2);
  const layers = [];
  for (let i = 0; i < 3; i++) {
    const p = new T.Group();
    stack.add(p);
    layers.push(p);
    mesh(
      p,
      plate,
      new T.MeshPhongMaterial({
        color: 0x3421a0,
        specular: 0xd4baff,
        shininess: 25,
      }),
      0,
    );
    for (let [y, col] of [
      [0.24, 0xeaddff],
      [-0.038, 0x8254ff],
      [0.015, 0xb798ff],
    ])
      mesh(p, rim, mat(col), y).scale.set(1.024, 1, 1.024);
    const top = mesh(
      p,
      new T.PlaneGeometry(3.78, 3.78),
      new T.MeshBasicMaterial({ map: tex[+(i === 2)], alphaTest: 0.5 }),
      0.269,
    );
    top.rotation.x = -Math.PI / 2;
    for (let j = -14; j <= 14; j++) {
      const u = j * 0.105;
      for (let sign of [-1, 1]) {
        const led = mesh(
          p,
          new T.BoxGeometry(0.032, 0.085, 0.032),
          mat(j % 4 ? 0x8561eb : 0xffffff),
          0.13,
        );
        led.position.x = sign === 1 ? u : 1.91;
        led.position.z = sign === 1 ? 1.91 : u;
      }
    }
    for (let q of [-1, 1]) {
      glow(p, q * 1.8, 0.22, 1.7, 1.6, 0.9);
      glow(p, 1.79, 0.22, q * 1.67, 1.4, 0.72);
    }
    if (i < 2) glow(p, 0, 0.52, 0, 6, 1);
  }
  scene.add(new T.AmbientLight(0xb27aff, 1));
  for (let x of [-4, 4]) {
    let d = new T.DirectionalLight(x > 0 ? 0xf1ddff : 0x876fff, 3);
    d.position.set(x, 2, 3);
    scene.add(d);
  }
  const orbit = new T.Group();
  scene.add(orbit);
  for (let j = 0; j < 4; j++) {
    const r = 2.96 + j * 0.21;
    const ring = mesh(
      orbit,
      new T.RingGeometry(r, r + 0.008, 180),
      new T.MeshBasicMaterial({
        color: 0xb295ff,
        transparent: true,
        opacity: j === 1 ? 0.42 : 0.18,
        side: T.DoubleSide,
      }),
      -1.21,
    );
    ring.rotation.x = -Math.PI / 2;
    const dot = glow(
      orbit,
      r * Math.cos(j * 4),
      -1.21,
      r * Math.sin(j * 4),
      0.6,
      1,
    );
  }
  const pts = [];
  for (let i = 0; i < 720; i++) {
    let angle = Math.random() * tau,
      r = 2.3 + Math.random() * 3.1;
    pts.push(r * Math.sin(angle), Math.random() * 6 - 3, r * Math.cos(angle));
  }
  const cloud = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(pts, 3),
    ),
    new T.PointsMaterial({
      size: 1.8,
      transparent: true,
      opacity: 0.66,
      color: 0xbbaaff,
    }),
  );
  scene.add(cloud);
  // Double helix of particles folds inward between chapters.
  const track = new T.BufferGeometry();
  const particles = [];
  for (let i = 0; i < 3600; i++)
    particles.push((i / 3600) * Math.PI * 2, Math.random(), Math.random());
  track.setAttribute("position", new T.Float32BufferAttribute(particles, 3));
  const shader = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { phase: { value: 0 }, clock: { value: 0 }, bend: { value: 0 } },
    vertexShader: `uniform float clock,phase,bend; varying float bright;
  void main(){
    float a=position.x+clock*.17+phase*2.;
    float j=step(.5,position.z)*2.-1.;
    float y=sin(a*3.+clock*.4)*.28*j;
    float rad=3.16+y+position.y*.24-bend*1.7;
    vec3 p=vec3(rad*cos(a),rad*sin(a)*.49+j*.19,rad*sin(a)*.88);
    p.y+=.46*sin(a*2.+phase*3.+clock*.6);
    bright=.23+.77*pow(max(0.,cos(4.*a-clock*2.)),4.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=1.+bright*1.4;
  }`,
    fragmentShader: `varying float bright;void main(){gl_FragColor=vec4(.34,.62,1.,bright*.67);}`,
  });
  const helix = new T.Points(track, shader);
  helix.frustumCulled = false;
  scene.add(helix);
  const draw = storyObjects(scene, glow);
  let raf,
    hoverX = 0,
    hoverY = 0,
    tilt = 0,
    pan = 0,
    t = options.current.play ? 0 : 2,
    last = 0,
    yaw = 0,
    pitch = 0,
    drag = false,
    space = 0,
    onscreen = true;
  const size = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.setSize(w, h);
    const s = Math.max(6.35, (7.6 * h) / w) / 2;
    Object.assign(camera, {
      left: (-s * w) / h,
      right: (s * w) / h,
      top: s,
      bottom: -s,
    });
    camera.updateProjectionMatrix();
  });
  size.observe(host);
  const watch = new IntersectionObserver(
    ([e]) => (onscreen = e.isIntersecting),
  );
  watch.observe(host);
  host.onpointerdown = (e) => {
    host.setPointerCapture(e.pointerId);
    drag = true;
  };
  host.onlostpointercapture = () => (drag = false);
  host.onpointerleave = () => {
    hoverX = hoverY = 0;
  };
  host.onpointermove = (e) => {
    const box = host.getBoundingClientRect();
    hoverX = (e.clientX - box.left) / box.width - 0.5;
    hoverY = (e.clientY - box.top) / box.height - 0.5;
    if (drag) {
      yaw += e.movementX * 0.01;
      pitch = T.MathUtils.clamp(pitch + e.movementY * 0.006, -0.8, 0.8);
    }
  };
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!onscreen || now - last < 15) return;
    if (options.current.play && !drag) t += Math.min((now - last) / 1000, 0.06);
    last = now;
    const progress = Number(host.parentElement.dataset.phase || 0);
    const scroll = options.current.play ? progress : Math.round(progress);
    const wave = Math.sin(scroll * Math.PI) ** 2;
    shader.uniforms.phase.value = scroll;
    shader.uniforms.clock.value = t;
    shader.uniforms.bend.value = wave;
    helix.rotation.z = scroll * 0.92 + 0.13 * Math.sin(t * 0.48);
    camera.zoom = 1 + 0.32 * wave;
    camera.position.set(Math.sin(scroll * Math.PI) * 1.65, 6 + 0.86 * wave, 10);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    const scale = draw(scroll, t, yaw + pan, pitch + tilt, space);
    stack.visible = orbit.visible = scale > 0.01;
    orbit.scale.setScalar(scale);
    cloud.rotation.x = scroll * 0.8;
    cloud.scale.setScalar(1 + 0.22 * wave);
    cloud.material.size = 1.8 + 1.35 * wave;
    space +=
      ((options.current.spread ? 0.46 : 0) +
        (scroll < 2 ? 0.05 : 0.53) -
        space) *
      0.08;
    pan += ((options.current.play ? hoverX * 0.3 : 0) - pan) * 0.075;
    tilt += ((options.current.play ? hoverY * 0.25 : 0) - tilt) * 0.075;
    const entrance = options.current.play ? Math.max(0, 1 - t / 1.5) ** 3 : 0;
    stack.scale.setScalar(scale * (0.94 - entrance * 0.32));
    stack.rotation.order = "XYZ";
    stack.rotation.y =
      0.73 +
      yaw +
      pan -
      entrance * 1.7 +
      0.19 * Math.sin(t * 0.63) +
      (scroll - 1) * Math.PI;
    stack.rotation.x = pitch + tilt + 0.035 * Math.sin(t * 0.8);
    stack.position.y = 0.09 * Math.cos(t * 1.36);
    layers.forEach(
      (p, i) =>
        (p.position.y =
          (i - 1) *
            (0.94 + space + entrance * 1.5 + 0.095 * Math.sin(t * 1.4)) -
          0.12),
    );
    layers.forEach(
      (layer, i) =>
        (layer.rotation.y = (i - 1) * Math.max(0, scroll - 2.6) * 0.71),
    );
    layers.forEach((layer, i) => {
      layer.position.x = (i - 1) * Math.sin(scroll * Math.PI) * 0.57;
      layer.rotation.z = (i - 1) * wave * 0.19;
    });
    orbit.rotation.y = t * 0.22 + scroll * 1.65;
    cloud.rotation.y = -t * 0.065;
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    watch.disconnect();
    size.disconnect();
    scene.traverse((o) => {
      o.geometry?.dispose();
      if (o.material)
        [o.material].flat().forEach((material) => material.dispose());
    });
    [...tex, light].forEach((m) => m.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
export default function Core() {
  const ref = useRef(),
    [play, P] = useState(
      !matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [spread, S] = useState(false),
    [fallback, F] = useState(false);
  const opts = useRef();
  opts.current = { play, spread };
  useEffect(() => {
    try {
      return build(ref.current, opts);
    } catch {
      F(true);
    }
  }, []);
  return (
    <div className={"model " + (play ? "" : "paused")}>
      <div
        ref={ref}
        className="scene"
        aria-label="Interactive VERIXA model, drag to rotate"
      />
      {fallback && (
        <div className={"fallback " + (spread ? "wide" : "")}>
          <i />
          <i />
          <i>V</i>
        </div>
      )}
      <div className="controls">
        <button
          aria-label={play ? "Pause animation" : "Play animation"}
          onClick={() => P(!play)}
        >
          {play ? <Pause /> : <Play />}
        </button>
        <button
          aria-label="Separate layers"
          aria-pressed={spread}
          onClick={() => S(!spread)}
        >
          <Layers />
        </button>
        {!fallback && (
          <span>
            <Rotate3d /> Drag to rotate
          </span>
        )}
      </div>
    </div>
  );
}
