import { perpendicularLine } from "./geometry.js";
import { generateRoots, rectFns } from "./composition.js";
import { grid } from "./squares.js";

new p5((p) => {
  p.setup = () => {
    const numRoots = 3;
    const roots = generateRoots(p, {
      numRoots,
      vertical: false,
    });

    // draw
    const dims = roots[numRoots - 1];
    console.log(dims);
    p.createCanvas(dims.w, dims.h);
    // p.background("gray");

    const { perpFeet, diags, pointsOfInterest } = rectFns(dims);

    grid(p, dims, [perpFeet.bl, diags.tl], 15);

    [diags, perpFeet]
      .map((obj) => Object.values(obj))
      .flat()
      .forEach(([p1, p2]) => {
        p.line(p1.x, p1.y, p2.x, p2.y);
      });

    Object.entries(pointsOfInterest).forEach(([name, point]) => {
      p.ellipse(point.x, point.y, 10, 10);
      p.fill("red");
      p.textSize(24);
      p.text(name, point.x + 10, point.y);
    });
  };

  function draw() {
    // put drawing code here
  }
});
