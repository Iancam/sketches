export function weightedRandom(values, weights) {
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
