// I want create a structure to control
// randomness

// I would specify the size of a bucket of color,
// and the distance between that bucket and any other.

function setup() {
  createCanvas(windowWidth, windowHeight);

  let buckets = [
    {
      size: randomGaussian(20, 5),
      constraints: { pts: [1, 2, 3, 4], minDistance: 15 },
    },
    {
      size: randomGaussian(3, 1),
      constraints: { pts: [2, 3], minDistance: 5, maxDistance: 10 },
    },
    {
      size: randomGaussian(3, 1),
      constraints: { pts: [1, 3], minDistance: 5, maxDistance: 10 },
    },
    {
      size: randomGaussian(3, 1),
      constraints: { pts: [1, 2], minDistance: 5, maxDistance: 10 },
    },
    {
      size: randomGaussian(5, 1),
      constraints: { pts: [1, 2, 3], minDistance: 50 },
    },
  ];

  buckets = fillLocations(buckets, 10);

  // this is not a pure function
  // it mutates the buckets array
  function fillLocations(buckets, scale) {
    // generate locations
    for (let i = 0; i < buckets.length; i++) {
      let attempts = 0;
      let bucket = buckets[i];
      while (attempts < 1000) {
        // generate location
        let location = [
          random() * (windowWidth - bucket.size),
          random() * (windowHeight - bucket.size),
        ];
        let locationValid = true;
        // check all buckets for location and distance
        for (let j = 0; j < buckets.length; j++) {
          const otherBucket = buckets[j];
          if (otherBucket === bucket || !otherBucket.location) {
            continue;
          }
          const Distance = distance(location, otherBucket.location) / scale;

          const bucketInDistance = (bucket) => {
            let val = true;
            if (bucket.constraints.minDistance) {
              val = Distance > bucket.constraints.minDistance;
            }
            if (bucket.constraints.maxDistance) {
              val = val && Distance < bucket.constraints.maxDistance;
            }
            return val;
          };

          const bucketConstraintsNotMet = (bucket) => {
            return (
              bucket.constraints.pts.includes(i) && !bucketInDistance(bucket)
            );
          };

          if (
            bucketConstraintsNotMet(otherBucket) ||
            bucketConstraintsNotMet(bucket)
          ) {
            locationValid = false;
            break;
          }
        }
        attempts++;
        if (locationValid) {
          bucket.location = location;
          break;
        }
      }
    }
    return buckets;
  }

  let grid = initializeGrid(windowWidth, windowHeight);

  // draw buckets to data grid
  for (const bucket of buckets) {
    if (!bucket.location) {
      continue;
    }
    pointCloud(bucket.size * scale, "red", bucket.location);
  }
}

function distance(a, b) {
  return Math.sqrt(
    (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])
  );
}

function pointCloud(size, col, location) {
  fill(col);
  const density = size * 100;
  for (let i = 0; i < density; i++) {
    circle(
      location[0] + randomGaussian(0, size / 2),
      location[1] + randomGaussian(0, size / 2),
      2
    );
  }
}

function initializeGrid(width, height) {
  let grid = [];
  for (let i = 0; i < height; i++) {
    grid.push([]);
    for (let j = 0; j < width; j++) {
      grid[i].push(null);
    }
  }
  return {
    grid,
    width,
    height,
    drawCircle: (cx, cy, radius, value) => {
      let xMin = Math.max(0, cx - radius);
      let xMax = Math.min(width - 1, cx + radius);
      let yMin = Math.max(0, cy - radius);
      let yMax = Math.min(height - 1, cy + radius);
      for (let y = yMin; y < yMax; y++) {
        for (let x = xMin; x < xMax; x++) {
          let dx = x - cx;
          let dy = y - cy;
          if (dx * dx + dy * dy <= radius * radius) {
            grid[y][x] = value;
          }
        }
      }
      return grid;
    },
    drawFractalCircle: (
      cx,
      cy,
      radius,
      value,
      octaves = 3,
      roughness = 0.5
    ) => {
      let maxOffset = radius * roughness;
      let xMin = Math.max(0, cx - radius - maxOffset);
      let xMax = Math.min(width - 1, cx + radius + maxOffset);
      let yMin = Math.max(0, cy - radius - maxOffset);
      let yMax = Math.min(height - 1, cy + radius + maxOffset);

      for (let y = yMin; y < yMax; y++) {
        for (let x = xMin; x < xMax; x++) {
          let dx = x - cx;
          let dy = y - cy;
          let angle = Math.atan2(dy, dx);

          // Calculate fractal noise
          let radiusOffset = 0;
          let amplitude = 1;
          let frequency = 0.01;

          for (let i = 0; i < octaves; i++) {
            let noiseVal = noise(
              Math.cos(angle) * frequency,
              Math.sin(angle) * frequency
            );
            radiusOffset += (noiseVal - 0.5) * amplitude * maxOffset;

            amplitude *= 0.5;
            frequency *= 2;
          }

          let effectiveRadius = radius + radiusOffset;
          let dist = Math.sqrt(dx * dx + dy * dy);

          if (dist <= effectiveRadius) {
            // Optional: add falloff near the edge
            let edgeDist = effectiveRadius - dist;
            let edgeWidth = radius * 0.05;

            if (edgeDist < edgeWidth) {
              let t = edgeDist / edgeWidth;
              let currentValue = grid[y][x] || 0;
              grid[y][x] = lerp(currentValue, value, t);
            } else {
              grid[y][x] = value;
            }
          }
        }
      }
      return grid;
    },
    drawRect: (x, y, w, h, value) => {
      for (let i = y; i < y + h; i++) {
        for (let j = x; j < x + w; j++) {
          grid[i][j] = value;
        }
      }
      return grid;
    },
  };
}

// function draw() {
// 	// put drawing code here
// }
