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

  const cornerPts = (key) => {
    const [, dimsId, first, second] = key.match(/p(\d)([bltr])([bltr])/);
    const index = numRoots - 1;
    const targetDims = roots[index - Number(dimsId)];

    const ptFrags = {
      b: { y: targetDims.h },
      t: { y: roots[index].h - targetDims.h },
      l: { x: roots[index].w - targetDims.w },
      r: { x: targetDims.w },
    };
    return { ...ptFrags[first], ...ptFrags[second] };
  };

  return { roots, cornerPts };
}
