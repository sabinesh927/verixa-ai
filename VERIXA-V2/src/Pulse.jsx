import React, { useRef, useEffect, useState } from "react";
import * as T from "three";
import {
  ArrowUpRight,
  Orbit,
  Code2,
  Network,
  ScanLine,
  GitCompare,
  FileCheck2,
  FileText,
} from "lucide-react";

// Each filament follows the same deformed sphere, with a different co-latitude.
export function Globe({ playing, links }) {
  const host = useRef(null),
    live = useRef(playing),
    [fallback, F] = useState(false);
  live.current = playing;
  useEffect(() => {
    const el = host.current;
    let r;
    try {
      r = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      F(true);
      return;
    }
    r.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    el.appendChild(r.domElement);
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(43, 1, 0.1, 50);
    camera.position.z = 6;
    const group = new T.Group();
    scene.add(group);
    const position = [],
      indices = [];
    for (let i = 0; i < 96; i++)
      for (let j = 0; j <= 200; j++) {
        const k = position.length / 3;
        position.push((j * Math.PI) / 100, (i + 0.5) / 96, i % 8);
        if (j) indices.push(k - 1, k);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(position, 3));
    geo.setIndex(indices);
    const uniforms = { clock: { value: 0 }, force: { value: 0 } };
    const material = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float clock,force;varying vec4 shade;
   void main(){
    float a=position.x,b=position.y*3.14159,t=clock*.63;
    float wave=sin(3.*a+b*6.+t)*.12+cos(a*5.-t*1.3-b*3.)*.06;
    float radius=1.54+wave*sin(b)+force*.26;
    vec3 v=radius*vec3(sin(b)*cos(a),cos(b),sin(b)*sin(a));
    v.y+=.24*sin(v.x*2.2+t)+.16*cos(v.z*2.3-t);
    float shine=pow(.5+.5*cos(b*12.-t*3.+a*2.),6.);
    vec3 col=mix(vec3(.22,.74,1.),vec3(.56,.22,1.),smoothstep(-1.3,1.,v.x));
    col=mix(col,vec3(.97,.77,1.),shine);
    vec4 view=modelViewMatrix*vec4(v,1.);
    float opacity=(.19+.52*smoothstep(-6.4,-5.,view.z))*(.61+shine*.74);
    shade=vec4(col,opacity);
    gl_Position=projectionMatrix*view;
   }`,
      fragmentShader: `varying vec4 shade;void main(){gl_FragColor=shade;}`,
    });
    const shell = new T.LineSegments(geo, material);
    shell.frustumCulled = false;
    group.add(shell);
    const ringMaterial = new T.MeshBasicMaterial({
      color: 0xaa94ff,
      transparent: true,
      opacity: 0.42,
    });
    const dotMaterial = new T.MeshBasicMaterial({ color: 0xc9f7ff });
    const orbit = new T.Group();
    scene.add(orbit);
    const count = 3 + Math.min(links, 6);
    for (let j = 0; j < 2; j++) {
      const ring = new T.Mesh(
        new T.TorusGeometry(2.26 + j * 0.2, 0.005, 5, 180),
        ringMaterial,
      );
      ring.rotation.set(1.19, j * 0.33, j * 0.16);
      orbit.add(ring);
      for (let k = j; k < count; k += 2) {
        const a = (k * 6.283) / count,
          d = 2.26 + j * 0.2;
        const dot = new T.Mesh(
          new T.SphereGeometry(0.043, 12, 10),
          dotMaterial,
        );
        dot.position.set(d * Math.cos(a), d * Math.sin(a), 0);
        ring.add(dot);
      }
    }
    const stars = [];
    for (let j = 0; j < 600; j++)
      stars.push(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 6,
        Math.random() * 3 - 2,
      );
    const dust = new T.Points(
      new T.BufferGeometry().setAttribute(
        "position",
        new T.Float32BufferAttribute(stars, 3),
      ),
      new T.PointsMaterial({
        size: 0.014,
        color: 0xc6c0ff,
        transparent: true,
        opacity: 0.65,
      }),
    );
    scene.add(dust);
    let x = 0,
      y = 0,
      angle = 0,
      spin = 0,
      zoom = 0,
      raf,
      last = 0,
      time = 0,
      visible = true,
      dirty = true,
      drag = false;
    const size = new ResizeObserver(() => {
      let w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.position.z = Math.max(6, 6.8 / camera.aspect);
      camera.updateProjectionMatrix();
      r.setSize(w, h);
      dirty = true;
    });
    size.observe(el);
    const watch = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      dirty = true;
    });
    watch.observe(el);
    el.onpointerdown = (e) => {
      drag = true;
      el.setPointerCapture(e.pointerId);
    };
    el.onlostpointercapture = () => (drag = false);
    el.onpointermove = (e) => {
      let rect = el.getBoundingClientRect();
      x = (e.clientX - rect.left) / rect.width - 0.5;
      y = (e.clientY - rect.top) / rect.height - 0.5;
      if (drag) angle += e.movementX * 0.014;
      dirty = true;
    };
    el.onpointerleave = () => {
      x = 0;
      y = 0;
      dirty = true;
    };
    el.onclick = () => {
      zoom = 1;
      dirty = true;
    };
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!visible || now - last < 25 || (!live.current && !dirty)) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      dirty = false;
      if (live.current) {
        time += dt;
        zoom *= 0.93;
        spin += (angle - spin) * 0.16;
      } else {
        spin = angle;
        zoom = 0;
      }
      uniforms.clock.value = time;
      uniforms.force.value = zoom;
      group.rotation.set(
        0.29 + y * 0.37,
        0.28 * time + spin + x * 0.48,
        -0.4 + 0.16 * Math.sin(time * 0.7),
      );
      orbit.rotation.z = 0.4 + x * 0.4;
      orbit.rotation.y = 0.22 + y * 0.3;
      orbit.children.forEach(
        (ring, i) => (ring.rotation.z = (i ? -0.39 : 0.54) * time + spin),
      );
      dust.rotation.z = time * 0.035;
      r.render(scene, camera);
    }
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      watch.disconnect();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      r.dispose();
      r.domElement.remove();
    };
  }, [links]);
  return (
    <div
      className="globe"
      ref={host}
      role="img"
      aria-label="VERIXA interactive orbital core. Drag to turn."
    >
      {fallback && <div className="orbFallback" />}
    </div>
  );
}
export function Counter({ value }) {
  const [v, V] = useState(value);
  useEffect(() => {
    if (
      !value ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.querySelector(".still")
    ) {
      V(value);
      return;
    }
    const start = performance.now();
    let frame;
    function run(t) {
      const p = Math.min(1, (t - start) / 650);
      V(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(run);
    }
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <strong>{v}</strong>;
}
