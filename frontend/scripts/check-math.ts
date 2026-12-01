import assert from "node:assert/strict";
import { calcFrequency } from "../src/lib/frequency.ts";
import { simulateGold, simulateSeries } from "../src/lib/gold.ts";

const freq = calcFrequency({
  orders: 1200,
  customers: 500,
  repeat: 180,
  days: 365,
  aov: 450,
});

assert.equal(freq.frequency, 2.4);
assert.equal(freq.repeatRate, 36);
assert.equal(freq.gapDays, 365 / 2.4);
assert.equal(freq.yearly, 2.4);
assert.equal(freq.annualValue, 1080);
assert.equal(freq.tone, "good");

const excellent = calcFrequency({ orders: 10, customers: 4, repeat: 2, days: 30, aov: 10 });
assert.equal(excellent.tone, "excellent");
assert.equal(excellent.repeatRate, 50);

const poor = calcFrequency({ orders: 10, customers: 10, repeat: 1, days: 30, aov: 10 });
assert.equal(poor.tone, "poor");

const capped = calcFrequency({ orders: 10, customers: 4, repeat: 9, days: 30, aov: 1 });
assert.equal(capped.repeatRate, 100);
assert.equal(capped.repeatExceeds, true);

const gold = simulateGold({
  startYear: 2026,
  startMonth: 11,
  priceStart: 25,
  priceNow: 50,
  gramsPerMonth: 1,
  now: new Date(2026, 11, 1),
});

assert.equal(gold.months, 2);
assert.equal(gold.grams, 2);
assert.equal(gold.cost, 75);
assert.equal(gold.value, 100);
assert.equal(gold.profit, 25);
assert.equal(Math.round(gold.roi * 10) / 10, 33.3);
assert.equal(gold.years.length, 1);
assert.equal(gold.years[0].paid, 75);
assert.equal(gold.years[0].value, 100);
assert.equal(gold.futureStart, false);

const future = simulateGold({
  startYear: 2027,
  startMonth: 3,
  priceStart: 40,
  priceNow: 50,
  gramsPerMonth: 2,
  now: new Date(2026, 11, 1),
});
assert.equal(future.futureStart, true);
assert.equal(future.months, 1);
assert.equal(future.cost, 80);
assert.equal(future.value, 100);

const longRun = simulateGold({
  startYear: 1900,
  startMonth: 1,
  priceStart: 10,
  priceNow: 40,
  gramsPerMonth: 1,
  now: new Date(2026, 11, 1),
});
assert.equal(longRun.capped, true);
assert.equal(longRun.months, 600);
assert.equal(longRun.points.at(-1)?.value, longRun.value);

const series = simulateSeries({
  startYear: 2026,
  startMonth: 11,
  gramsPerMonth: 1,
  nowAsk: 40,
  quotes: [
    { year: 2026, month: 11, ask: 20 },
    { year: 2026, month: 12, ask: 30 },
  ],
  now: new Date(2026, 11, 1),
});
assert.equal(series.months, 2);
assert.equal(series.cost, 60);
assert.equal(series.value, 80);
assert.equal(series.profit, 20);

console.log("math checks passed");
