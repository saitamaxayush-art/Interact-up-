// A small 2D rigid-body world for the Students footer. Planes cruise on a trimmed glide until their
// paths cross; the hit is solved as an impulse between two bodies (momentum and spin are shared),
// and from then on gravity, air drag and the floor decide what happens. Units are pixels and seconds.

export type Vec = { x: number; y: number };

export type Plane = {
  id: number;
  mode: "fly" | "fall" | "rest";
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  /** 1 flies right, -1 flies left (the shape is mirrored so it is never upside down). */
  dir: 1 | -1;
  size: number;
  mass: number;
  inertia: number;
  color: number;
  thrown: boolean;
  /** The glide path a flying plane follows: height as a function of distance travelled. */
  path: (x: number) => number;
  speed: number;
  cruise: number;
  age: number;
  still: number;
  touching: boolean;
  trail: Vec[];
};

export type Hit = { x: number; y: number; force: number; thrown: boolean; colors: [number, number] };

export type World = { width: number; height: number; planes: Plane[]; nextId: number };

export const GRAVITY = 640;
const DRAG_ALONG = 0.0016; // slicing through the air
const DRAG_FLAT = 0.017; // falling on its broad side
const SPIN_DAMPING = 1.4;
const BOUNCE = 0.4;
const GRIP = 0.3;

// The drawing is a 100 x 60 box. These are its three outer corners, measured from their centre and
// turned so the nose points along +x. The same points are used to draw and to collide.
export const CENTRE = { x: 52.67, y: 29.33 };
export const TILT = (31 * Math.PI) / 180;
const CORNERS: Vec[] = [
  { x: 2, y: 28 },
  { x: 98, y: 2 },
  { x: 58, y: 58 },
].map((p) => {
  const x = p.x - CENTRE.x;
  const y = p.y - CENTRE.y;
  return { x: x * Math.cos(TILT) - y * Math.sin(TILT), y: x * Math.sin(TILT) + y * Math.cos(TILT) };
});

export function hull(p: Plane): Vec[] {
  const k = p.size / 100;
  const c = Math.cos(p.angle);
  const s = Math.sin(p.angle);
  return CORNERS.map((v) => {
    const x = v.x * k;
    const y = v.y * k * p.dir;
    return { x: p.x + x * c - y * s, y: p.y + x * s + y * c };
  });
}

export function makePlane(world: World, opts: { dir: 1 | -1; size: number; x: number; speed: number; path: (x: number) => number; color: number; thrown?: boolean }): Plane {
  const mass = (opts.size / 100) ** 2;
  const plane: Plane = {
    id: world.nextId++,
    mode: "fly",
    x: opts.x,
    y: opts.path(opts.x),
    vx: opts.dir * opts.speed,
    vy: 0,
    angle: opts.dir === 1 ? 0 : Math.PI,
    spin: 0,
    dir: opts.dir,
    size: opts.size,
    mass,
    inertia: mass * (opts.size * 0.28) ** 2,
    color: opts.color,
    thrown: !!opts.thrown,
    path: opts.path,
    speed: opts.speed,
    cruise: opts.thrown ? opts.speed * 0.62 : opts.speed,
    age: 0,
    still: 0,
    touching: false,
    trail: [],
  };
  glide(plane, 0);
  world.planes.push(plane);
  return plane;
}

/** A trimmed glider: speed bleeds toward cruise and the nose follows the path. */
function glide(p: Plane, dt: number) {
  p.speed += (p.cruise - p.speed) * Math.min(1, dt * 0.9);
  const slope = (p.path(p.x + 1) - p.path(p.x - 1)) / 2;
  const run = p.speed / Math.hypot(1, slope); // distance along x for this airspeed
  const x = p.x + p.dir * run * dt;
  const y = p.path(x);
  p.vx = p.dir * run;
  p.vy = slope * p.dir * run;
  p.x = x;
  p.y = y;
  p.angle = Math.atan2(p.vy, p.vx);
}

/** Free fall. Air resists the flat of the wing far more than the edge, which is what makes it flutter. */
function tumble(p: Plane, dt: number) {
  const c = Math.cos(p.angle);
  const s = Math.sin(p.angle);
  let along = p.vx * c + p.vy * s;
  let flat = -p.vx * s + p.vy * c;
  const speed = Math.hypot(along, flat);
  // Implicit form of quadratic drag, so a violent hit can never make it overshoot.
  along /= 1 + DRAG_ALONG * speed * dt;
  flat /= 1 + DRAG_FLAT * speed * dt;
  p.vx = along * c - flat * s;
  p.vy = along * s + flat * c + GRAVITY * dt;
  // The centre of pressure sits behind the centre of mass, so the nose swings into the wind and overshoots.
  p.spin += 0.00012 * flat * speed * dt;
  p.spin /= 1 + SPIN_DAMPING * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.angle += p.spin * dt;
}

const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;
const cross = (a: Vec, b: Vec) => a.x * b.y - a.y * b.x;

function inside(pt: Vec, poly: Vec[]) {
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const side = Math.sign(cross({ x: b.x - a.x, y: b.y - a.y }, { x: pt.x - a.x, y: pt.y - a.y }));
    if (side && sign && side !== sign) return false;
    sign ||= side;
  }
  return true;
}

/** Separating axis test between two triangles. Returns the push direction (a to b), depth and contact. */
export function overlap(a: Vec[], b: Vec[]) {
  let depth = Infinity;
  let n: Vec = { x: 1, y: 0 };
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const axis = { x: (q.y - p.y) / len, y: (p.x - q.x) / len };
      const pa = a.map((v) => dot(v, axis));
      const pb = b.map((v) => dot(v, axis));
      const forward = Math.max(...pa) - Math.min(...pb);
      const backward = Math.max(...pb) - Math.min(...pa);
      if (forward <= 0 || backward <= 0) return null;
      if (Math.min(forward, backward) < depth) {
        depth = Math.min(forward, backward);
        n = forward < backward ? axis : { x: -axis.x, y: -axis.y };
      }
    }
  }
  let points = [...a.filter((v) => inside(v, b)), ...b.filter((v) => inside(v, a))];
  if (!points.length) {
    // Edges crossed with no corner inside: use the two corners that reach furthest into each other.
    points = [a.reduce((m, v) => (dot(v, n) > dot(m, n) ? v : m)), b.reduce((m, v) => (dot(v, n) < dot(m, n) ? v : m))];
  }
  const at = { x: points.reduce((t, v) => t + v.x, 0) / points.length, y: points.reduce((t, v) => t + v.y, 0) / points.length };
  return { n, depth, at };
}

/** Equal and opposite impulses at the contact point. Returns the closing speed. */
export function collide(a: Plane, b: Plane, n: Vec, at: Vec) {
  const ra = { x: at.x - a.x, y: at.y - a.y };
  const rb = { x: at.x - b.x, y: at.y - b.y };
  const relative = () => ({
    x: b.vx - b.spin * rb.y - (a.vx - a.spin * ra.y),
    y: b.vy + b.spin * rb.x - (a.vy + a.spin * ra.x),
  });
  const push = (dir: Vec, j: number) => {
    a.vx -= (dir.x * j) / a.mass;
    a.vy -= (dir.y * j) / a.mass;
    a.spin -= (cross(ra, dir) * j) / a.inertia;
    b.vx += (dir.x * j) / b.mass;
    b.vy += (dir.y * j) / b.mass;
    b.spin += (cross(rb, dir) * j) / b.inertia;
  };
  const effective = (dir: Vec) => 1 / a.mass + 1 / b.mass + cross(ra, dir) ** 2 / a.inertia + cross(rb, dir) ** 2 / b.inertia;
  const closing = -dot(relative(), n);
  if (closing <= 0) return 0;
  const j = ((1 + BOUNCE) * closing) / effective(n);
  push(n, j);
  // Paper catches on paper: friction along the contact surface adds the rest of the spin.
  const t = { x: -n.y, y: n.x };
  const jt = Math.max(-GRIP * j, Math.min(GRIP * j, -dot(relative(), t) / effective(t)));
  push(t, jt);
  return closing;
}

function floor(p: Plane, ground: number) {
  p.touching = false;
  let sink = 0;
  for (const v of hull(p)) {
    const below = v.y - ground;
    if (below < 0) continue;
    p.touching = true;
    sink = Math.max(sink, below);
    const r = { x: v.x - p.x, y: v.y - p.y };
    const vy = p.vy + p.spin * r.x;
    if (vy <= 0) continue;
    const jn = ((1 + (vy > 60 ? 0.22 : 0)) * vy) / (1 / p.mass + r.x ** 2 / p.inertia);
    p.vy -= jn / p.mass;
    p.spin -= (r.x * jn) / p.inertia;
    const vx = p.vx - p.spin * r.y;
    const jt = Math.max(-0.5 * jn, Math.min(0.5 * jn, -vx / (1 / p.mass + r.y ** 2 / p.inertia)));
    p.vx += jt / p.mass;
    p.spin -= (r.y * jt) / p.inertia;
  }
  p.y -= sink;
}

const onStage = (p: Plane, w: World) => p.x > -p.size * 0.2 && p.x < w.width + p.size * 0.2;

/** Advance the world by one small fixed step and report any new crashes. */
export function step(world: World, dt: number): Hit[] {
  const hits: Hit[] = [];
  const ground = world.height - 6;
  for (const p of world.planes) {
    p.age += dt;
    if (p.mode === "fly") glide(p, dt);
    else if (p.mode === "fall") {
      tumble(p, dt);
      // Soft walls keep a wreck in view while it comes down.
      if ((p.x < 8 && p.vx < 0) || (p.x > world.width - 8 && p.vx > 0)) p.vx *= -0.35;
      floor(p, ground);
      p.still = p.touching && Math.hypot(p.vx, p.vy) < 22 && Math.abs(p.spin) < 0.6 ? p.still + dt : 0;
      if (p.still > 0.35 || (p.touching && p.age > 9)) {
        p.mode = "rest";
        p.age = 0;
        p.vx = p.vy = p.spin = 0;
      }
    }
  }
  const active = world.planes.filter((p) => p.mode !== "rest" && onStage(p, world));
  for (let i = 0; i < active.length; i++) {
    for (let k = i + 1; k < active.length; k++) {
      const a = active[i];
      const b = active[k];
      if (Math.hypot(a.x - b.x, a.y - b.y) > (a.size + b.size) * 0.7) continue;
      const c = overlap(hull(a), hull(b));
      if (!c) continue;
      const fresh = a.mode === "fly" || b.mode === "fly";
      // Pull them apart, the lighter one moving further.
      const share = b.mass / (a.mass + b.mass);
      a.x -= c.n.x * c.depth * share;
      a.y -= c.n.y * c.depth * share;
      b.x += c.n.x * c.depth * (1 - share);
      b.y += c.n.y * c.depth * (1 - share);
      // Paper snags rather than slides, so the blow lands partway between the touching edge and the line of centres.
      const gap = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const blow = { x: c.n.x + (b.x - a.x) / gap, y: c.n.y + (b.y - a.y) / gap };
      const norm = Math.hypot(blow.x, blow.y) || 1;
      const force = collide(a, b, { x: blow.x / norm, y: blow.y / norm }, c.at);
      for (const p of [a, b]) {
        if (p.mode !== "fly") continue;
        p.mode = "fall"; // both lose their glide in the same instant
        p.age = 0;
      }
      if (fresh) hits.push({ x: c.at.x, y: c.at.y, force, thrown: a.thrown || b.thrown, colors: [a.color, b.color] });
    }
  }
  return hits;
}
