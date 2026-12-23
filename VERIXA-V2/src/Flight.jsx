import React, { useEffect, useRef } from "react";
import * as THREE from "three";

// A perspective corridor sits behind the orthographic product illustration.
export default function Flight() {
  const ref = useRef();
  useEffect(() => {
    const canvas = ref.current,
      stage = canvas.parentElement,
      model = stage.querySelector(".model");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }
    const scene = new THREE.Scene(),
      cam = new THREE.PerspectiveCamera(67, 1, 0.1, 130);
    const corridor = new THREE.Group();
    scene.add(corridor);
    const u = {
      time: { value: 0 },
      speed: { value: 0 },
      travel: { value: 0 },
      origin: { value: new THREE.Vector2() },
    };
    const lines = [],
      ids = [];
    function line(a, b, kind) {
      lines.push(...a, ...b);
      ids.push(kind, kind);
    }
    // Sections of luminous rails, circular gates and radial markers.
    let seed = 101;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j < 32; j++) {
      const z = -j * 3;
      for (let i = 0; i < 100; i++) {
        let a = (i * Math.PI) / 50,
          b = ((i + 1) * Math.PI) / 50;
        const at = (a, r, z0 = z) => [r * Math.cos(a), r * Math.sin(a), z0];
        if (i % 10 < 8) line(at(a, 5), at(b, 5), 0);
        if (i % 5 === 0) line(at(a, 4.82), at(a, 5.32), 1);
        if (i % 2 === 0) line(at(a, 5), at(a, 5, z - 3), 2);
        let r = 2.5 + random() * 5,
          depth = z - random() * 3;
        if (random() > 0.55)
          line(at(a, r, depth), at(a, r, depth - random() * 1.6), 3 + random());
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(lines, 3));
    geo.setAttribute("kind", new THREE.Float32BufferAttribute(ids, 1));
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: u,
      vertexShader: `attribute float kind;uniform float travel; uniform float speed; uniform float time;uniform vec2 origin;varying vec4 tint;
 void main(){
 vec3 p=position;
 float depth=-p.z-travel;
 float a=depth*.037+travel*.046+time*.07;
 p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xy;
 p.xy+=vec2(sin(a*2.),cos(a*1.7))*.34*speed;
 vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
 clip.xy+=origin*clip.w;
 gl_Position=clip;
 float fade=smoothstep(1.,6.,depth)*(1.-smoothstep(23.,52.,depth));
 float pulse=.4+.6*pow(.5+.5*cos(depth*.96+time*2.),4.);
 float light=kind>2.5?.55*fract(kind):kind>1.5?.09:kind>.5?.49:.31*pulse;
 vec3 col=mix(vec3(.57,.29,1.),vec3(.14,.85,1.),.5+.5*sin(a*5.+p.y*.72));
 tint=vec4(col,fade*light*speed*1.8);
 }`,
      fragmentShader: `varying vec4 tint;void main(){gl_FragColor=tint;}`,
    });
    const tunnel = new THREE.LineSegments(geo, material);
    tunnel.frustumCulled = false;
    corridor.add(tunnel);
    // Flowing fibre strands along the lower edge.
    const fibre = new THREE.BufferGeometry(),
      samples = [];
    for (let j = 0; j < 46; j++)
      for (let i = 0; i < 160; i++)
        samples.push(i / 80 - 1, j / 45, 0, (i + 1) / 80 - 1, j / 45, 0);
    fibre.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(samples, 3),
    );
    const ink = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: u,
      vertexShader: `uniform float time;uniform float travel;uniform float speed;varying vec4 tint;
 void main(){
 float x=position.x;float n=position.y;float t=time*.42+travel*.15;
 float y=-.76+.118*sin(x*3.+t+n*2.)+.085*cos(x*5.-t*.72-n)+.09*n+.03*sin(t+n*4.);
 gl_Position=vec4(x,y,0.,1.);
 float beam=pow(max(0.,cos(x*4.-t*2.+n)),18.);
 tint=vec4(mix(vec3(.35,.11,1.),vec3(.19,.64,1.),n),(.07+beam*.15)*sin(n*3.14159)*(1.-speed));
 }`,
      fragmentShader: `varying vec4 tint;void main(){gl_FragColor=tint;}`,
    });
    const wave = new THREE.LineSegments(fibre, ink);
    wave.frustumCulled = false;
    scene.add(wave);
    let raf,
      last = 0,
      time = 0,
      active = true;
    const resize = new ResizeObserver(() => {
      const w = stage.clientWidth,
        h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    });
    resize.observe(stage);
    const watch = new IntersectionObserver(
      ([entry]) => (active = entry.isIntersecting),
    );
    watch.observe(stage);
    function run(now) {
      raf = requestAnimationFrame(run);
      if (!active || now - last < 30) return;
      const stopped = motion.matches || model.classList.contains("paused");
      const p = Number(model.dataset.phase || 0);
      if (!stopped) time += Math.min(0.08, (now - last) / 1000);
      last = now;
      const k = stopped ? 0 : Math.sin(p * Math.PI) ** 4;
      const small = stage.clientWidth <= 800;
      u.origin.value.set(
        small ? 0 : 0.46 * Math.cos(p * Math.PI),
        small ? -0.32 * (1 - k) : 0,
      );
      u.speed.value = k;
      u.time.value = time;
      u.travel.value = p * 10;
      cam.position.z = -p * 10;
      corridor.visible = k > 0.002;
      renderer.render(scene, cam);
    }
    raf = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      resize.disconnect();
      [geo, material, ink, fibre, renderer].forEach((x) => x.dispose());
    };
  }, []);
  return <canvas aria-hidden="true" className="flight" ref={ref} />;
}
