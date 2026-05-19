export function intersect_point([point1, point2], [point3, point4]) {
  const ua =
    ((point4.x - point3.x) * (point1.y - point3.y) -
      (point4.y - point3.y) * (point1.x - point3.x)) /
    ((point4.y - point3.y) * (point2.x - point1.x) -
      (point4.x - point3.x) * (point2.y - point1.y));
  if (Math.abs(ua) < 1e-10) return null; // parallel lines
  const ub =
    ((point2.x - point1.x) * (point1.y - point3.y) -
      (point2.y - point1.y) * (point1.x - point3.x)) /
    ((point4.y - point3.y) * (point2.x - point1.x) -
      (point4.x - point3.x) * (point2.y - point1.y));
  if (Math.abs(ub) < 1e-10) return null;

  const x = point1.x + ua * (point2.x - point1.x);
  const y = point1.y + ua * (point2.y - point1.y);

  return { x, y };
}

// Returns all unique pairwise intersections from an array of lines.
// Each line is [{x,y},{x,y}]. Returns array of {x, y} points.
export function lineIntersections(lines) {
  const pts = [];
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const intersect = intersect_point(lines[i], lines[j]);
      if (intersect) {
        pts.push(intersect);
      }
    }
  }
  return pts;
}

// Clips an infinite line (defined by two points) to a bounding box {x, y, w, h}.
// Returns a segment [{x,y},{x,y}] or null if the line misses the box entirely.
export function clipLineToBounds(p1, p2, bounds) {
  const { x: bx, y: by, w: bw, h: bh } = bounds;
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  let tMin = -Infinity;
  let tMax = Infinity;

  const clip = (denom, numer) => {
    if (Math.abs(denom) < 1e-10) return numer <= 0;
    const t = numer / denom;
    if (denom < 0) tMin = Math.max(tMin, t);
    else tMax = Math.min(tMax, t);
    return tMin <= tMax;
  };

  if (!clip(-dx, p1.x - bx)) return null;
  if (!clip(dx, bx + bw - p1.x)) return null;
  if (!clip(-dy, p1.y - by)) return null;
  if (!clip(dy, by + bh - p1.y)) return null;
  if (tMin > tMax) return null;

  return [
    { x: p1.x + tMin * dx, y: p1.y + tMin * dy },
    { x: p1.x + tMax * dx, y: p1.y + tMax * dy },
  ];
}

// Builds polygon regions from a set of lines within a bounding box.
// Returns an array of polygons, each being an array of {x,y} vertices in order.
// bounds: {x, y, w, h}
export function buildRegions(lines, bounds) {
  const { x: bx, y: by, w: bw, h: bh } = bounds;

  // Collect all candidate points: corners + intersections clipped to bounds
  const corners = [
    { x: bx, y: by },
    { x: bx + bw, y: by },
    { x: bx + bw, y: by + bh },
    { x: bx, y: by + bh },
  ];
  const intersections = lineIntersections(lines).filter(
    (p) => p.x >= bx && p.x <= bx + bw && p.y >= by && p.y <= by + bh,
  );
  const allPts = [...corners, ...intersections];

  // Also add midpoints of clipped segments to capture boundary vertices
  lines.forEach((l) => {
    const seg = clipLineToBounds(l[0], l[1], bounds);
    if (seg) {
      allPts.push(seg[0], seg[1]);
    }
  });

  // For each candidate point, test which "side" of every line it is on.
  // Group points that share the same side-signature into the same region.
  const signature = (p) =>
    lines
      .map((l) => {
        const cross =
          (l[1].x - l[0].x) * (p.y - l[0].y) -
          (l[1].y - l[0].y) * (p.x - l[0].x);
        return cross > 0 ? 1 : cross < 0 ? -1 : 0;
      })
      .join(",");

  const regionMap = new Map();
  allPts.forEach((p) => {
    const sig = signature(p);
    if (!regionMap.has(sig)) regionMap.set(sig, []);
    regionMap.get(sig).push(p);
  });

  // For each group, compute convex hull to get a clean ordered polygon
  return Array.from(regionMap.values())
    .filter((pts) => pts.length >= 3)
    .map((pts) => convexHull(pts));
}

// Returns a convex hull of points as an ordered array of {x,y} vertices.
export function convexHull(pts) {
  const sorted = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o, a, b) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower = [];
  for (const p of sorted) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0
    )
      lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (const p of [...sorted].reverse()) {
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0
    )
      upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return [...lower, ...upper];
}

// Ray casting: returns true if point p is inside the polygon (array of {x,y}).
export function pointInPolygon(p, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x,
      yi = polygon[i].y;
    const xj = polygon[j].x,
      yj = polygon[j].y;
    const intersects =
      yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function perpendicularFoot(p, [p1, p2]) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const t = ((p.x - p1.x) * dx + (p.y - p1.y) * dy) / (dx * dx + dy * dy);
  return {
    x: p1.x + t * dx,
    y: p1.y + t * dy,
  };
}

export function perpendicularLine(p, [p1, p2]) {
  const foot = perpendicularFoot(p, [p1, p2]);
  return [p, foot];
}

export function distanceFromLine(p, [p1, p2]) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const t = Math.max(
    0,
    Math.min(1, ((p.x - p1.x) * dx + (p.y - p1.y) * dy) / (dx * dx + dy * dy)),
  );
  const closest = { x: p1.x + t * dx, y: p1.y + t * dy };
  return Math.sqrt((p.x - closest.x) ** 2 + (p.y - closest.y) ** 2);
}
