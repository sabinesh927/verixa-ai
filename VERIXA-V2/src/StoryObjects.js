import * as T from "three";
const TAU = Math.PI * 2;
const steel = new T.ShaderMaterial({
  vertexShader: `varying vec3 n; varying vec3 p;
 void main(){n=normalMatrix*normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 n; varying vec3 p;
 void main(){
 vec3 N=normalize(n);
 vec3 r=reflect(vec3(0.,0.,-1.),N);
 float rim=pow(1.-abs(N.z),2.);
 float soft=smoothstep(.08,.95,abs(r.y+.25*r.x));
 float bar=pow(max(0.,1.-abs(r.y+r.x*.28-.35)),14.);
 float key=pow(max(0.,1.-abs(r.x-.48)),16.);
 float w=.5+.5*sin(4.*atan(p.y,p.x));
 vec3 base=mix(vec3(.09,.035,.28),vec3(.035,.2,.39),w);
 vec3 color=base*(.45+1.4*soft)+soft*vec3(.16,.1,.31)+bar*vec3(.9,.79,1.)+key*vec3(.5,.9,1.)+rim*vec3(.55,.36,.9);
 gl_FragColor=vec4(color,1.);
 }`,
});
export function storyObjects(scene, glow) {
  const root = new T.Group();
  scene.add(root);
  const add = (parent, geo, material) => {
    const obj = new T.Mesh(geo, material);
    parent.add(obj);
    return obj;
  };
  const flat = (color) => new T.MeshBasicMaterial({ color });
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const band = new T.Group();
    root.add(band);
    rings.push(band);
    const r = 2.62 - i * 0.49,
      tube = i === 1 ? 0.13 : 0.19;
    const color = i === 1 ? 0x73efff : 0xbc9aff;
    for (let j = 0; j < 6; j++) {
      const seg = add(
        band,
        new T.TorusGeometry(r, tube, 20, 48, TAU / 6 - 0.036),
        steel,
      );
      seg.rotation.z = (j * TAU) / 6;
      const seam = add(
        band,
        new T.TorusGeometry(r, tube * 0.83, 12, 4, 0.025),
        flat(color),
      );
      seam.rotation.z = seg.rotation.z - 0.03;
    }
    for (let side of [-1, 1])
      add(
        band,
        new T.TorusGeometry(r + side * tube, 0.012, 6, 180),
        flat(color),
      );
    for (let j = 0; j < 3; j++) {
      const a = (TAU * j) / 3;
      glow(band, r * Math.cos(a), r * Math.sin(a), 0.17, 1.52, 0.93);
    }
  }
  const marks = new T.Group();
  root.add(marks);
  const ticks = [];
  for (let i = 0; i < 144; i++) {
    const a = (i * TAU) / 144;
    for (let r of [3.04, i % 6 ? 3.084 : 3.18])
      ticks.push(r * Math.cos(a), r * Math.sin(a), 0);
  }
  marks.add(
    new T.LineSegments(
      new T.BufferGeometry().setAttribute(
        "position",
        new T.Float32BufferAttribute(ticks, 3),
      ),
      new T.LineBasicMaterial({
        color: 0x9689ff,
        transparent: true,
        opacity: 0.72,
      }),
    ),
  );
  const logo = new T.Group();
  root.add(logo);
  function emblem(points, color) {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    const geo = new T.ExtrudeGeometry(shape, {
      depth: 0.11,
      bevelSize: 0.036,
      bevelThickness: 0.05,
      bevelSegments: 5,
    });
    add(logo, geo, [flat(color), steel]);
  }
  emblem(
    [
      [-1, 0.76],
      [-0.54, 0.76],
      [0, -0.17],
      [0.54, 0.76],
      [1, 0.76],
      [0.05, -0.94],
      [-0.05, -0.94],
    ],
    0xf6f1ff,
  );
  emblem(
    [
      [-0.27, 0.76],
      [0.27, 0.76],
      [0, 0.26],
    ],
    0x90eeff,
  );
  glow(logo, 0, 0, -0.24, 5, 0.98);
  const graph = new T.Group();
  scene.add(graph);
  const nodes = [],
    beads = [];
  const geo = new T.IcosahedronGeometry(0.24, 1);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      r = i === 0 ? 0 : 1.1 + 1.5 * (i / 14);
    const sphere = add(graph, geo, i === 0 ? flat(0xe6e0ff) : steel);
    sphere.position.set(
      Math.cos(a) * r,
      Math.sin(a) * r,
      Math.sin(i * 3.16 + i * 0.26) * 1.3,
    );
    if (!i) sphere.scale.setScalar(1.75);
    nodes.push(sphere);
    glow(sphere, 0, 0, 0.23, 1.5, 0.84);
    if (i) {
      const from = nodes[i < 6 ? 0 : (i % 5) + 1].position,
        to = sphere.position;
      const curve = new T.LineCurve3(from, to);
      add(
        graph,
        new T.TubeGeometry(curve, 1, 0.018, 6),
        flat(i % 2 ? 0xa07cff : 0x68e3ff),
      );
      beads.push({
        from,
        to,
        dot: add(graph, new T.SphereGeometry(0.053, 8, 8), flat(0xffffff)),
      });
    }
  }
  const check = new T.Group();
  root.add(check);
  const path = new T.CurvePath();
  const line = (a, b) =>
    path.add(new T.LineCurve3(new T.Vector3(...a), new T.Vector3(...b)));
  line([-0.92, 0, 0], [-0.26, -0.66, 0]);
  line([-0.26, -0.66, 0], [0.97, 0.67, 0]);
  add(check, new T.TubeGeometry(path, 54, 0.14, 12), flat(0x95ffed));
  glow(check, 0, 0, -0.4, 5, 0.97);
  // Tapered light trails rotate in three different orbital planes.
  const trails = Array.from({ length: 3 }, (_, i) => {
    const axis = new T.Group(),
      rotor = new T.Group();
    scene.add(axis);
    axis.add(rotor);
    const radius = 2.8 + i * 0.105;
    const pts = [],
      colors = [];
    const tint = new T.Color(i === 1 ? 0x70edff : 0xcdadff);
    for (let j = 0; j <= 96; j++) {
      const u = j / 96,
        angle = (u - 1) * 1.88;
      const c = tint.clone().multiplyScalar(u * u);
      for (const side of [-1, 1]) {
        const r = radius + side * 0.018 * u;
        pts.push(r * Math.cos(angle), r * Math.sin(angle), 0);
        colors.push(c.r, c.g, c.b);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const indices = [];
    for (let j = 0; j < 192; j += 2)
      indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
    geo.setIndex(indices);
    add(
      rotor,
      geo,
      new T.MeshBasicMaterial({
        side: T.DoubleSide,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    glow(rotor, radius, 0, 0, 0.83, 0.98);
    return { axis, rotor };
  });
  return function draw(p, t, yaw, pitch, spread) {
    const pulse = Math.sin(Math.PI * p) ** 2;
    trails.forEach(({ axis, rotor }, i) => {
      axis.rotation.set(
        -0.56 + Math.sin(0.3 * t + i * 2) * 0.72,
        Math.cos(i * 2.4 + t * 0.21) * 0.92,
        p * 0.87 + i,
      );
      rotor.rotation.z = t * (0.48 + i * 0.12) + i * 2.1 + p * 3.15;
      axis.scale.setScalar(0.96 - 0.28 * pulse);
    });
    const ease = (x) => T.MathUtils.smoothstep(x, 0, 1);
    const first = 1 - ease((p - 0.18) / 0.68),
      last = ease((p - 3.13) / 0.68);
    const network = ease((p - 1.14) / 0.7) * (1 - ease((p - 2.12) / 0.7));
    const size = (obj, v) => {
      obj.visible = v > 0.001;
      obj.scale.setScalar(Math.max(0.0001, v));
    };
    size(root, (first + last) * 0.93);
    size(graph, network);
    const assemble = 1 - ease(t / 1.85);
    size(logo, first * (1 - 0.78 * assemble));
    logo.rotation.y = assemble * 3.14;
    size(check, last);
    for (let group of [root, graph]) {
      group.rotation.order = "XYZ";
      group.rotation.x = -0.54 + pitch;
      group.rotation.y =
        yaw +
        Math.sin(t * 0.62) * 0.14 +
        (group === root ? (1 - first - last) * 3 : p * 3.14 + t * 0.12);
    }
    nodes.forEach((node, i) => {
      node.scale.setScalar(
        (i ? 1 : 1.75) * (1 + 0.15 * Math.sin(t * 2.6 - i * 0.55)),
      );
    });
    marks.rotation.z = -t * 0.08;
    rings.forEach((ring, i) => {
      ring.rotation.x =
        [0.35, -0.61, 0.22][i] +
        Math.sin(t * 0.48 + i) * 0.23 +
        (1 - first - last) * 3.8;
      ring.rotation.y = [-0.5, 0.19, 0.44][i] + Math.sin(t * 0.37 + i) * 0.105;
      ring.rotation.z = (i % 2 ? 1 : -1) * t * 0.24;
      const fan = 1 - ease((t - i * 0.15) / 1.65);
      ring.rotation.x += fan * 2.3;
      ring.rotation.y += fan * (i % 2 ? -2.9 : 2.9);
      ring.position.z = (i - 1) * (spread + fan * 1.7);
    });
    beads.forEach(({ from, to, dot }, i) =>
      dot.position.lerpVectors(from, to, (i * 0.2 + t * 0.48) % 1),
    );
    return Math.max(0, 1 - first - last - network);
  };
}
