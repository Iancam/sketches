function weightedRandom(items, weights) {
  let totalWeight = weights.reduce((a, b) => a + b, 0);

  let random = Math.random() * totalWeight;
  let currentWeight = 0;

  for (let i = 0; i < items.length; i++) {
    currentWeight += weights[i];
    if (random < currentWeight) {
      return items[i];
    }
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  angleMode(DEGREES);
  // make a line of circles from the bottom to the bottom third of the canvas
  // add some jitter to the x position of each circle
  // add some lean to the line of circles
  // vary the size of the circles
  const barkColor = "#C7D1D9";
  const leafColor = "#F2B705";

  const treeDensity = 1000;
  for (let i = 0; i < treeDensity; i++) {
    const x = random(windowWidth);
    circleLine(
      x,
      0,
      x - random(5, 15),
      random(10) > 1 ? (windowHeight * 1) / 3 : (windowHeight * 2) / 3,
      random(20, 40),
      0, // random(-10, 10),
      () => {
        const yellows = chroma(leafColor)
          .darken(random(0, 2))
          .brighten(random(0, 2))
          .hex();

        return weightedRandom(
          [
            yellows,
            "#B87333",
            chroma("#39FF14")
              .darken(random(1, 3))
              .desaturate(random(0, 2))
              .hex(),
          ],
          [10, 1, 1]
        );
      }
    );
  }

  for (let i = 0; i < treeDensity; i++) {
    const x = random(windowWidth);

    circleLine(
      x,
      random(10) > 1 ? (windowHeight * 1) / 3 : (windowHeight * 0) / 3,
      x - random(5, 15),
      random(10) > 1 ? (windowHeight * 2) / 3 : windowHeight,
      random(20, 40),
      0, // random(-10, 10),
      () =>
        random() > 0.1
          ? chroma(barkColor)
              .mix("brown", random(0.0, 0.2))
              .mix("black", random(0.0, 0.1))
              .hex()
          : chroma(barkColor)
              .mix("black", random(0.8, 1))

              .hex()
    );
  }

  for (let i = 0; i < treeDensity * 1.5; i++) {
    const x = random(windowWidth);

    circleLine(
      x,
      random(10) > 1 ? (windowHeight * 2) / 3 : windowHeight / 3,
      x - random(5),
      windowHeight,
      random(20, 40),
      0, // random(-10, 10),
      () => {
        const base = chroma("orange")
          .darken(random(0, 2))
          .mix("brown", random(0.1, 0.3))
          .mix("black", random(0.3, 1))
          .mix("green", random(0, 0.3))
          .hex();
        const yellow = chroma(leafColor)
          .darken(random(0, 2))
          .brighten(random(0, 2))
          .hex();
        const blue = chroma("blue")
          .mix("green", random(0.5, 0.7))
          // .mix("yellow", random(0.1, 0.2))
          .desaturate(random(0.5, 2))
          .darken(random(0, 2))
          .brighten(random(0, 2))
          .hex();
        const colors = [base, blue, yellow, "hotpink", "neongreen"];

        const weights = [10, 1.5, 6, 1, 1];
        return weightedRandom(colors, weights);
      }
    );
  }
}

function circleLine(x1, y1, x2, y2, density, lean, colorFn) {
  push();
  translate(x1, randomGaussian(y1, 50));
  rotate(lean);
  const color = colorFn();
  noStroke();
  fill(color);
  for (let i = 0; i < density; i++) {
    circle(
      random(0, x2 - x1),
      random(0, randomGaussian(y2 - y1, 50)),
      randomGaussian(3, 2)
    );
  }
  pop();
}
