export const MAX_MONTHS = 600;

export type MonthPoint = {
  year: number;
  month: number;
  cost: number;
  value: number;
  grams: number;
};

export type YearRow = {
  year: number;
  grams: number;
  paid: number;
  value: number;
};

export type GoldInput = {
  startYear: number;
  startMonth: number;
  priceStart: number;
  priceNow: number;
  gramsPerMonth: number;
  now?: Date;
};

export type GoldResult = {
  months: number;
  grams: number;
  cost: number;
  value: number;
  profit: number;
  roi: number;
  points: MonthPoint[];
  years: YearRow[];
  effectiveYear: number;
  effectiveMonth: number;
  futureStart: boolean;
  capped: boolean;
};

export function simulateGold(input: GoldInput): GoldResult {
  const now = input.now ?? new Date();
  const endYear = now.getFullYear();
  const endMonth = now.getMonth() + 1;
  const priceStart = input.priceStart;
  const priceNow = input.priceNow;
  const gramsPerMonth = input.gramsPerMonth;

  const requested =
    (endYear - input.startYear) * 12 + (endMonth - input.startMonth) + 1;

  let months = Math.max(1, requested);
  let startYear = input.startYear;
  let startMonth = input.startMonth;
  let capped = false;

  if (months > MAX_MONTHS) {
    capped = true;
    months = MAX_MONTHS;
    const endIndex = endYear * 12 + (endMonth - 1);
    const startIndex = endIndex - (MAX_MONTHS - 1);
    startYear = Math.floor(startIndex / 12);
    startMonth = (startIndex % 12) + 1;
  }

  const growth = months > 1 ? Math.pow(priceNow / priceStart, 1 / (months - 1)) : 1;

  let grams = 0;
  let cost = 0;
  const points: MonthPoint[] = [];
  const byYear = new Map<number, YearRow>();

  for (let i = 0; i < months; i++) {
    const rawPrice = priceStart * Math.pow(growth, i);
    const price = i === months - 1 && months > 1 ? priceNow : rawPrice;
    grams += gramsPerMonth;
    cost += gramsPerMonth * price;
    const monthIndex = startMonth - 1 + i;
    const year = startYear + Math.floor(monthIndex / 12);
    const month = (monthIndex % 12) + 1;
    const value = grams * price;
    points.push({ year, month, cost, value, grams });

    const row = byYear.get(year) ?? { year, grams: 0, paid: 0, value: 0 };
    row.grams += gramsPerMonth;
    row.paid += gramsPerMonth * price;
    row.value = value;
    byYear.set(year, row);
  }

  const value = grams * priceNow;
  const profit = value - cost;

  return {
    months,
    grams,
    cost,
    value,
    profit,
    roi: cost > 0 ? (profit / cost) * 100 : 0,
    points,
    years: [...byYear.values()],
    effectiveYear: startYear,
    effectiveMonth: startMonth,
    futureStart: requested < 1,
    capped,
  };
}

export type SeriesQuote = {
  year: number;
  month: number;
  ask: number;
};

export function simulateSeries(input: {
  startYear: number;
  startMonth: number;
  gramsPerMonth: number;
  nowAsk: number;
  quotes: SeriesQuote[];
  now?: Date;
}): GoldResult & { estimated: boolean } {
  const now = input.now ?? new Date();
  const endYear = now.getFullYear();
  const endMonth = now.getMonth() + 1;
  const quotes = new Map(input.quotes.map((quote) => [`${quote.year}-${quote.month}`, quote.ask]));

  let year = input.startYear;
  let month = input.startMonth;
  let grams = 0;
  let cost = 0;
  let last = input.nowAsk;
  let estimated = false;
  const points: MonthPoint[] = [];
  const byYear = new Map<number, YearRow>();

  const step = () => {
    const key = `${year}-${month}`;
    const quoted = quotes.get(key);
    const isCurrent = year === endYear && month === endMonth;
    let price = quoted ?? last;
    if (quoted == null) estimated = true;
    if (isCurrent) price = input.nowAsk;
    last = price;
    grams += input.gramsPerMonth;
    cost += input.gramsPerMonth * price;
    const value = isCurrent ? grams * input.nowAsk : grams * price;
    points.push({ year, month, cost, value, grams });
    const row = byYear.get(year) ?? { year, grams: 0, paid: 0, value: 0 };
    row.grams += input.gramsPerMonth;
    row.paid += input.gramsPerMonth * price;
    row.value = value;
    byYear.set(year, row);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  };

  let guard = 0;
  while ((year < endYear || (year === endYear && month <= endMonth)) && guard < MAX_MONTHS) {
    step();
    guard += 1;
  }

  if (points.length === 0) {
    step();
  }

  const value = grams * input.nowAsk;
  if (points.length > 0) {
    points[points.length - 1].value = value;
    const lastRow = byYear.get(points[points.length - 1].year);
    if (lastRow) lastRow.value = value;
  }
  const profit = value - cost;

  return {
    months: points.length,
    grams,
    cost,
    value,
    profit,
    roi: cost > 0 ? (profit / cost) * 100 : 0,
    points,
    years: [...byYear.values()],
    effectiveYear: input.startYear,
    effectiveMonth: input.startMonth,
    futureStart: false,
    capped: guard >= MAX_MONTHS,
    estimated,
  };
}

export function parseMonth(value: string) {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { year, month };
}
