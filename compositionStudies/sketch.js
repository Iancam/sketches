import { perpendicularLine } from "./geometry.js";
import { generateRoots } from "./composition.js";

new p5((p) => {
  p.setup = () => {
    // roots
    // root 1
    const dimsIndex = 2;
    const { roots, cornerPts } = generateRoots(p, {
      numRoots: dimsIndex,
      vertical: false,
    });

    console.log(roots);

    // points of interest
    // draw a line from the bottom left to the top right

    const diags = {
      bl: [cornerPts("p0bl"), cornerPts("p0tr")],
      tr: [cornerPts("p0bl"), cornerPts("p0tr")],
      br: [cornerPts("p0tl"), cornerPts("p0br")],
      tl: [cornerPts("p0tl"), cornerPts("p0br")],
    };

    console.log("diags", diags);
    const linesToPerpFoots = {
      ...diags,
      trp: perpendicularLine(cornerPts("p0tr"), diags.br),
      brp: perpendicularLine(cornerPts("p0br"), diags.tr),
      blp: perpendicularLine(cornerPts("p0bl"), diags.br),
      tlp: perpendicularLine(cornerPts("p0tl"), diags.tr),
    };
    console.log("feet", linesToPerpFoots);

    const linesToRoots = {
      tr: [cornerPts("p1tr"), cornerPts("p0br")],
      br: [cornerPts("p1br"), cornerPts("p0tr")],
      bl: [cornerPts("p1bl"), cornerPts("p0tl")],
      tl: [cornerPts("p1tl"), cornerPts("p0bl")],
    };

    // draw
    const dims = roots[dimsIndex - 1];
    p.createCanvas(dims.w, dims.h);
    p.background("gray");

    Object.values(linesToPerpFoots).forEach(([p1, p2]) => {
      p.line(p1.x, p1.y, p2.x, p2.y);
    });

    Object.values(linesToRoots).forEach(([p1, p2]) => {
      p.stroke("red");
      p.line(p1.x, p1.y, p2.x, p2.y);
    });

    // const trIntersect = intersect_point(lines.diag1, lines.tr);
    // const brIntersect = intersect_point(lines.diag2, lines.br);
    // const blIntersect = intersect_point(lines.diag1, lines.bl);
    // const tlIntersect = intersect_point(lines.diag2, lines.tl);
  };

  function draw() {
    // put drawing code here
  }
});
