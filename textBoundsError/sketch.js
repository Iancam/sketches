let font;

function preload() {
  font = loadFont("./CourierPrime-Regular.ttf");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  const myText = "La Garita Stock Driveway Road";
  const name = myText.split(" ").join("\n");
  textFont(font);
  textSize(12);
  textAlign(CENTER, CENTER);
  const bounds = font.textBounds(name, 200, 200);
  const baseline = bounds.y + textAscent() / 2;

  // bounds.y -= bounds.h / 2;
  strokeWeight(1);
  stroke("black");
  rect(bounds.x, bounds.y, bounds.w, bounds.h);
  text(name, 200 + bounds.w, 200);

  strokeWeight(1);
  stroke("black");
  rect(200 + bounds.w, 200 - bounds.h / 2, bounds.w, bounds.h);
  strokeWeight(10);
  point(200, 200);
  strokeWeight(5);
  stroke("red");
  point(200, baseline);
  textAlign(CENTER, BASELINE);
  strokeWeight(1);
  text("baseline", 200, 200);
}

function draw() {
  // put drawing code here
}
