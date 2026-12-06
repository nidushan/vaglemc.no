import { HL } from "./vendor/hairline-kernel.js";

const { Cam, clamp, fillet, fit, hull, mk, open, pointer, poly, proj, put, rad, register, seg, solid, spring, stepS, disposer } = HL;

const rearHub = [-66, 26];
const frontHub = [76, 26];
const steeringHead = [40, 0, 66];
const axis = [-Math.sin(rad(27)), 0, Math.cos(rad(27))];
const world = (x, y, z) => [.9 * x + .436 * y, -.436 * x + .9 * y, z];

function steer([x, y, z], angle) {
  const [a, b, c] = [x - steeringHead[0], y, z - steeringHead[2]];
  const [u, , w] = axis;
  const dot = u * a + w * c;
  const cos = Math.cos(angle), sin = Math.sin(angle), gap = 1 - cos;
  return [
    steeringHead[0] + a * cos - w * b * sin + u * dot * gap,
    b * cos + (w * a - u * c) * sin,
    steeringHead[2] + c * cos + u * b * sin + w * dot * gap,
  ];
}

const arc = ([x, z], radius, start = 0, end = 360, steps = 36) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const angle = rad(start + (end - start) * i / steps);
    return [x + radius * Math.cos(angle), z + radius * Math.sin(angle)];
  });

function capsule([x0, z0], [x1, z1], radius) {
  const angle = Math.atan2(z1 - z0, x1 - x0) * 180 / Math.PI;
  return arc([x0, z0], radius, angle + 90, angle + 270, 8)
    .concat(arc([x1, z1], radius, angle - 90, angle + 90, 8));
}

export function mountHarleySteering(stage) {
  HL.inject(document);
  const svg = mk("svg", { viewBox: "0 46 400 240", "aria-hidden": "true" }, stage);
  const range = 24;
  const bag = disposer();
  const camera = Cam(45, .5, 1.5);
  const bounds = [[-93, -8, 0], [-93, 8, 26], [-68, 0, 52], [39, -28, 110], [39, 28, 110]];
  for (const angle of [-34, 0, 34]) {
    for (const [x, z] of arc(frontHub, 26, 0, 360, 16)) {
      for (const depth of [-7, 7]) bounds.push(steer([x, depth, z], rad(angle)));
    }
  }
  fit(camera, bounds.map(point => world(...point)), 200, 166);
  const P = proj(camera);
  const rigid = (x, y, z) => P(...world(x, y, z));
  const group = mk("g", {}, svg);
  const fixed = [];
  const moving = [];
  const restAngle = -7;
  const steering = spring(restAngle, { eps: .02 });
  let over = null, lastAngle, litTank;

  function plate(parent, layer, shape, far, near, crease, highlight = false, convex = true) {
    const el = solid(parent);
    layer.push((project, active) => {
      const projectRing = (ring, y) => ring.map(([x, z]) => project(x, y, z));
      const nearSide = projectRing(shape, near);
      const outline = convex ? hull(projectRing(shape, far).concat(nearSide)) : nearSide;
      put(el, { sil: poly(outline), crease: crease ? open(projectRing(crease, near)) : "" });
      el.sil.classList.toggle("hi", highlight && active);
    });
  }

  function rod(parent, layer, start, end, radius, far, near, highlight = false) {
    plate(parent, layer, capsule(start, end, radius), far, near, null, highlight);
  }

  function wheel(parent, layer, center, near, highlight = false) {
    plate(parent, layer, arc(center, 26), -near, near, arc(center, 22.3, 26, 347), highlight);
    const spokes = mk("path", { class: "lo nf" }, parent);
    layer.push(project => {
      const points = arc(center, 20, 0, 330, 11);
      const hub = arc(center, 4.8, 35, 365, 11);
      spokes.setAttribute("d", points.map(([a, b], i) => seg(project(hub[i][0], near, hub[i][1]), project(a, near, b))).join(""));
    });
    plate(parent, layer, arc(center, 6.1, 0, 360, 24), near - 1, near + .7, arc(center, 3.4, 20, 310, 20));
  }

  function fender(parent, layer, center, depth, first, last) {
    const outer = arc(center, 30.6, first, last, 24);
    const inner = arc(center, 26.9, first, last, 24).reverse();
    const shell = fillet(outer.concat(inner), Array(50).fill(1.2), 3);
    plate(parent, layer, shell, -depth, depth, arc(center, 28.8, first + 6, last - 6, 24), false, false);
  }

  function finnedCylinder(start, end) {
    const [dx, dz] = [end[0] - start[0], end[1] - start[1]];
    const length = Math.hypot(dx, dz);
    const nx = -dz / length, nz = dx / length;
    rod(group, fixed, start, end, 8, -7, 9);
    const fins = mk("path", { class: "lo nf" }, group);
    fixed.push(project => {
      let path = "";
      for (const part of [.28, .43, .58, .73, .88]) {
        const x = start[0] + dx * part, z = start[1] + dz * part;
        path += seg(project(x - nx * 6, 9, z - nz * 6), project(x + nx * 6, 9, z + nz * 6));
      }
      fins.setAttribute("d", path);
    });
    const head = d => [end[0] + nx * d, end[1] + nz * d];
    rod(group, fixed, head(-5), head(5), 3.4, -8, 11);
  }

  wheel(group, fixed, rearHub, 7);
  fender(group, fixed, rearHub, 9, 20, 164);
  rod(group, fixed, [-65, 26], [-21, 51], 2.6, -7, 7);
  rod(group, fixed, [-65, 26], [-25, 21], 2.4, -7, 7);
  rod(group, fixed, [-25, 21], [27, 21], 2.8, -8, 8);
  rod(group, fixed, [27, 21], [43, 66], 2.8, -8, 8);
  rod(group, fixed, [-25, 52], [41, 67], 2.6, -4, 4);

  const fork = mk("g", {}, group);
  wheel(fork, moving, frontHub, 5.5, true);
  fender(fork, moving, frontHub, 7.2, 28, 153);
  rod(fork, moving, [76, 26], [41, 72], 2.4, 6, 9.5);
  rod(fork, moving, [76, 27], [60, 49], 3.4, 7, 10.4);
  rod(fork, moving, [43, 64], [48, 64], 2.5, -10, 10);
  plate(fork, moving, fillet([[43, 77], [54, 78], [60, 73], [60, 67], [49, 66], [45, 70]], [3, 3, 2, 2, 3, 3]), -8, 8, [[54, 76], [57.5, 72], [57.5, 68]]);
  rod(fork, moving, [42, 74], [39, 91], 2.5, -5, 5);

  finnedCylinder([1, 32], [-13, 53]);
  finnedCylinder([7, 32], [21, 54]);
  plate(group, fixed, arc([4, 31], 10.5, 0, 360, 30), -7, 12, arc([4, 31], 6.7, 36, 322, 22));
  plate(group, fixed, fillet([[-51, 59], [-43, 64], [-29, 62], [-16, 65], [-15, 59], [-27, 55], [-42, 55]], [2, 3, 3, 2, 2, 3, 3]), -9, 9, [[-48, 60], [-40, 62], [-28, 59], [-19, 61]]);
  plate(group, fixed, fillet([[-26, 62], [-15, 70], [2, 78], [22, 80], [35, 75], [36, 68], [27, 62], [6, 60], [-12, 60]], [3, 4, 5, 6, 5, 4, 4, 4, 3]), -11, 12, [[-17, 65], [-5, 70], [13, 75], [27, 75], [33, 72]], true);
  plate(group, fixed, fillet([[-53, 26], [2, 26], [16, 30], [23, 41], [26, 39], [20, 27], [5, 22], [-53, 22]], [1.5, 2, 3, 2, 2, 3, 2, 1.5]), 12, 15, [[-51, 24], [1, 24], [17, 28], [24, 39]]);
  rod(group, fixed, [-49, 17], [9, 17], 2.4, 11, 14);

  const bars = mk("path", { class: "nf sil" }, group);
  moving.push(project => bars.setAttribute("d", open([
    [28, -26, 102], [34, -19, 105], [39, -12, 96], [39, 0, 91],
    [39, 12, 96], [34, 19, 105], [28, 26, 102],
  ].map(point => project(...point)))));
  rod(group, moving, [27, 102], [34, 105], 2.8, -28, -21);
  rod(group, moving, [27, 102], [34, 105], 2.8, 21, 28);

  function draw() {
    const atRest = over === null;
    if (litTank !== atRest) {
      litTank = atRest;
      fixed.forEach(part => part(rigid, litTank));
    }
    if (lastAngle === steering.x) return;
    lastAngle = steering.x;
    const angle = rad(lastAngle);
    const project = (x, y, z) => rigid(...steer([x, y, z], angle));
    moving.forEach(part => part(project, over !== null));
  }

  const clock = register(stage, dt => {
    const movingStill = stepS(steering, dt);
    if (lastAngle !== steering.x) draw();
    return movingStill;
  });
  bag.add(clock.unregister);

  function retarget(angle) {
    over = angle;
    steering.t = angle ?? restAngle;
    const degrees = Math.round(steering.t);
    stage.setAttribute("aria-valuenow", String(degrees));
    stage.setAttribute("aria-valuetext", degrees ? `${Math.abs(degrees)} grader mot ${degrees < 0 ? "venstre" : "høyre"}` : "Rett fram");
    lastAngle = undefined;
    draw();
    clock.wake();
  }

  const steerAt = ([x]) => retarget(range * clamp((x - 200) / 112, -1, 1));
  bag.add(pointer(stage, { move: steerAt, down: steerAt, leave: () => retarget(null) }));
  const keyAngles = {
    ArrowLeft: () => steering.t - 4,
    ArrowDown: () => steering.t - 4,
    ArrowRight: () => steering.t + 4,
    ArrowUp: () => steering.t + 4,
    Home: () => -range,
    End: () => range,
  };
  bag.on(stage, "keydown", event => {
    const getAngle = Object.hasOwn(keyAngles, event.key) ? keyAngles[event.key] : null;
    if (!getAngle) return;
    event.preventDefault();
    retarget(clamp(getAngle(), -range, range));
  });
  bag.add(() => svg.replaceChildren());
  stage.setAttribute("aria-valuemin", String(-range));
  stage.setAttribute("aria-valuemax", String(range));
  retarget(null);
  stage.closest("figure").hidden = false;
  return bag.dispose;
}
