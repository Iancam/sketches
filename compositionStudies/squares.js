import { weightedRandom } from "../libraries/utils.js";
import { rectFns } from "./composition.js";
import { distanceFromLine } from "./geometry.js";
const colorAtFactory = (p5, dims, lines, squareSize) => (p) => {
  const scale = Math.max(dims.w, dims.h);

  const dists = lines.map((l) => distanceFromLine(p, l));
  const usedDist = Math.min(...dists);

  const fallOffLength = (scale / squareSize) * 2;
  const fallOff = usedDist / fallOffLength;

  const fallOffTruncRatio = 2 / 3;
  const truncDist = fallOffLength * fallOffTruncRatio;
  let lum;
  if (usedDist <= truncDist) {
    lum = p5.randomGaussian(0.5, 0.2) * (1 - fallOff);
  } else {
    lum = p5.randomGaussian(0.5, 0.2) * (1 - fallOffTruncRatio);
  }

  return chroma.hsl(0, 0.0, lum).hex();
};

function contrastColor(p5, col) {
  const lum1 = chroma(col).luminance();
  const posLum = Math.abs(p5.randomGaussian(0, 0.15));
  const lumContrast = lum1 + posLum;

  // if (lumContrast > 1) {
  //   lumContrast = lumContrast - 1;
  // }
  const contrast = chroma(col).set("hsl.l", lumContrast);
  return contrast.hex();
}

function rectWithColor(p5, x, y, size, colorAt) {
  p5.push();

  const c = "black"; //colorAt({ x, y });
  p5.fill(c);
  p5.stroke(colorAt({ x, y }));
  const strkWght = size / 3;
  p5.strokeWeight(strkWght);
  p5.rect(x + strkWght, y + strkWght, size - strkWght, size - strkWght);
  //triangles in the rect
  const x2 = x + strkWght;
  const y2 = y + strkWght;
  const s = size - strkWght;
  p5.noStroke();
  if (p5.random() < 0.8) {
    // diagonal: top-left to bottom-right
    p5.fill(c);
    p5.triangle(x2, y2, x2 + s, y2, x2, y2 + s); // top-left triangle
    p5.fill(c);
    p5.triangle(x2 + s, y2 + s, x2 + s, y2, x2, y2 + s); // bottom-right triangle
  } else {
    // diagonal: top-right to bottom-left
    p5.fill(c);
    p5.triangle(x2, y2, x2 + s, y2, x2 + s, y2 + s); // top-right triangle
    p5.fill(c);
    p5.triangle(x2, y2, x2, y2 + s, x2 + s, y2 + s); // bottom-left triangle
  }
  p5.pop();
}

export function grid(p5, dims, lines, size) {
  const colorAt = colorAtFactory(p5, dims, lines, size);
  const cols = Math.floor(dims.w / size);
  const rows = Math.floor(dims.h / size);
  console.log(cols, rows);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x = i * size;
      const y = j * size;
      rectWithColor(p5, x, y, size, colorAt);
    }
  }
}
