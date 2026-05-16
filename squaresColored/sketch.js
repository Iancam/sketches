function setup() {
  createCanvas(windowWidth, windowHeight);

  // make a grid of squares
  const cols = 0.89 * Math.floor((1 / 3) * 100);
  const rows = 0.89 * Math.floor((2 / 3) * 100);
  const squareSize = width / cols;

  // colorMode(HSL, 360, 100, 100, 100);
  // teal

  function col() {
    const hue = 185; //randomGaussian(180, 1);
    const lum = weightedRandom(
      [randomGaussian(0.3, 0.1), randomGaussian(0.5, 0.1)],
      [10, 3],
    );
    const col = chroma.hsl(hue, 0.4, lum).darken(1);

    col;
    return col.hex();
  }

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x = i * squareSize;
      const y = j * squareSize;

      rectWithColor(x, y, squareSize, col);
    }
  }
}

function weightedRandom(values, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const rand = Math.random() * sum;
  let runningSum = 0;
  for (let i = 0; i < values.length; i++) {
    runningSum += weights[i];
    if (rand <= runningSum) {
      return values[i];
    }
  }
}

function contrastColor(col) {
  const lum1 = chroma(col).luminance();
  const posLum = Math.abs(randomGaussian(0, 0.15));
  const lumContrast = lum1 + posLum;

  // if (lumContrast > 1) {
  //   lumContrast = lumContrast - 1;
  // }
  const contrast = chroma(col).set("hsl.l", lumContrast);
  return contrast.hex();
}

function rectWithColor(x, y, size, col) {
  push();

  const c = col();
  fill(c);
  stroke(contrastColor(c));
  const strkWght = size / 3;
  strokeWeight(strkWght);
  rect(x + strkWght, y + strkWght, size - strkWght, size - strkWght);
  //triangles in the rect
  const x2 = x + strkWght;
  const y2 = y + strkWght;
  const s = size - strkWght;
  noStroke();
  if (random() < 0.8) {
    // diagonal: top-left to bottom-right
    fill(col(c));
    triangle(x2, y2, x2 + s, y2, x2, y2 + s); // top-left triangle
    fill(col(c));
    triangle(x2 + s, y2 + s, x2 + s, y2, x2, y2 + s); // bottom-right triangle
  } else {
    // diagonal: top-right to bottom-left
    fill(col(c));
    triangle(x2, y2, x2 + s, y2, x2 + s, y2 + s); // top-right triangle
    fill(col(c));
    triangle(x2, y2, x2, y2 + s, x2 + s, y2 + s); // bottom-left triangle
  }
  pop();
}

// function draw() {
// 	// put drawing code here
// }
