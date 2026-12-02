export const NORTH = 1;
export const EAST = 2;
export const SOUTH = 4;
export const WEST = 8;

export type MazeGrid = number[][];

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const DIRS = [
  [0, -1, NORTH, SOUTH],
  [1, 0, EAST, WEST],
  [0, 1, SOUTH, NORTH],
  [-1, 0, WEST, EAST],
] as const;

export function generateMaze(cols: number, rows: number, seed: number): MazeGrid {
  const random = mulberry32(seed || 1);
  const open = Array.from({ length: rows }, () => Array.from({ length: cols }, () => 0));
  const seen = Array.from({ length: rows }, () => Array.from({ length: cols }, () => false));
  const stack: [number, number][] = [[0, 0]];
  seen[0][0] = true;

  while (stack.length > 0) {
    const [x, y] = stack[stack.length - 1];
    const options = DIRS.filter(([dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny][nx];
    });
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const [dx, dy, bit, opposite] = options[Math.floor(random() * options.length)];
    const nx = x + dx;
    const ny = y + dy;
    open[y][x] |= bit;
    open[ny][nx] |= opposite;
    seen[ny][nx] = true;
    stack.push([nx, ny]);
  }

  return open;
}

export type MazeRun = {
  id: number;
  seed: number;
  cols: number;
  rows: number;
  timeLimitSeconds: number;
  startedUnixMs: number;
  x: number;
  y: number;
  steps: number;
};

const RUN_KEY = "goldcom-maze-run";

export const MAZE_LEAVE_EVENT = "goldcom-maze-leave";

const OMAN_NATIONAL_NUMBER = /^(?:7[124-9]\d{6}|90[1-9]\d{5}|9[1-9]\d{6}|2[1-6]\d{6})$/;

function phoneDigits(phone: string): string {
  return phone
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/\D+/g, "");
}

export function clampPhoneDigits(phone: string): string {
  return phoneDigits(phone).slice(0, 8);
}

export function isOmanPhone(phone: string): boolean {
  const digits = phoneDigits(phone);
  const national = digits.startsWith("00968") && digits.length > 5
    ? digits.slice(5)
    : digits.startsWith("968") && digits.length > 8
      ? digits.slice(3)
      : digits;

  return OMAN_NATIONAL_NUMBER.test(national);
}

export function readRun(): MazeRun | null {
  try {
    const raw = sessionStorage.getItem(RUN_KEY);
    if (!raw) return null;
    const run = JSON.parse(raw) as MazeRun;
    if (!run?.id || !run.cols || !run.rows) return null;
    return run;
  } catch {
    return null;
  }
}

export function writeRun(run: MazeRun | null) {
  try {
    if (!run) sessionStorage.removeItem(RUN_KEY);
    else sessionStorage.setItem(RUN_KEY, JSON.stringify(run));
  } catch {
    /* private mode */
  }
}
