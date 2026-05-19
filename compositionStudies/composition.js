import { perpendicularLine } from "./geometry.js";

export function generateRoots(p, options = {}) {
  const { numRoots = 5, vertical = false } = options;
  const root1Size = Math.min(p.windowWidth, p.windowHeight) * (2 / 3);

  const diagLength = (width, height) =>
    Math.sqrt(width * width + height * height);

  const rootNext = (height, width, rootPrev) => ({
    h: vertical ? diagLength(rootPrev.w, rootPrev.h) : height,
    w: vertical ? width : diagLength(rootPrev.w, rootPrev.h),
  });

  const rootX = (height, width, level) => {
    if (level === 1) {
      return { w: height, h: height };
    }
    return rootNext(height, width, rootX(height, width, level - 1));
  };

  const roots = [];
  for (let i = 1; i <= numRoots; i++) {
    roots.push(rootX(root1Size, root1Size, i));
  }

  return roots;
}

export const rectFns = (targetDims) => {
  const cornerPts = (key) => {
    const [, dimsId, first, second] = key.match(/p(\d)([bltr])([bltr])/);
    const ptFrags = {
      b: { y: targetDims.h },
      t: { y: 0 },
      l: { x: 0 },
      // t: { y: roots[index].h - targetDims.h },
      // l: { x: roots[index].w - targetDims.w },
      r: { x: targetDims.w },
    };
    const res = { ...ptFrags[first], ...ptFrags[second] };
    if (res.x === undefined || res.y === Infinity)
      throw new Error(`Invalid key: ${key}`);
    return res;
  };

  const orientation = targetDims.h > targetDims.w ? "vert" : "horiz";

  // const linesToRoots = {
  //   tr: [cornerPts("p1tr"), cornerPts("p0br")],
  //   br: [cornerPts("p1br"), cornerPts("p0tr")],
  //   bl: [cornerPts("p1bl"), cornerPts("p0tl")],
  //   tl: [cornerPts("p1tl"), cornerPts("p0bl")],
  // };

  const diags = {
    bl: [cornerPts("p0bl"), cornerPts("p0tr")],
    tr: [cornerPts("p0bl"), cornerPts("p0tr")],
    br: [cornerPts("p0tl"), cornerPts("p0br")],
    tl: [cornerPts("p0tl"), cornerPts("p0br")],
  };

  const vert = orientation === "vert";
  const perpFeet = {
    [vert ? "tr" : "bl"]: perpendicularLine(cornerPts("p0tl"), diags.tr),
    [vert ? "tl" : "br"]: perpendicularLine(cornerPts("p0tr"), diags.br),
    [vert ? "bl" : "tr"]: perpendicularLine(cornerPts("p0br"), diags.tr),
    [vert ? "br" : "tl"]: perpendicularLine(cornerPts("p0bl"), diags.br),
  };

  const pointsOfInterest = Object.fromEntries(
    Object.entries(perpFeet).map(([key, line]) => [key, line[1]]),
  );

  return { cornerPts, diags, perpFeet, pointsOfInterest };
};
