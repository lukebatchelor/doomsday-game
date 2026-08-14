export const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export interface GameDate {
  year: number;
  month: number;
  day: number;
}

export interface YearCodeResult {
  yearCode: number;
  steps: string[];
}

export interface DoomsdayCalc {
  centuryIdx: number;
  yy: number;
  yearCode: number;
  yearSteps: string[];
  dday: number;
  diffRaw: number;
  diffMod: number;
  running1: number;
  finalIdx: number;
}

function centuryAnchorIdx(year: number): number {
  const century = Math.floor(year / 100) * 100;
  const table: Record<number, number> = { 1700: 0, 1800: 5, 1900: 3, 2000: 2, 2100: 0 };
  const key = 1700 + (((century - 1700) % 400) + 400) % 400;
  return table[key];
}

export function isLeap(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function monthDoomsday(year: number, month: number): number {
  const leap = isLeap(year);
  const table: Record<number, number> = {
    1: leap ? 4 : 3,
    2: leap ? 29 : 28,
    3: 14,
    4: 4,
    5: 9,
    6: 6,
    7: 11,
    8: 8,
    9: 5,
    10: 10,
    11: 7,
    12: 12,
  };
  return table[month];
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function yearCodeOdd11(yy: number): YearCodeResult {
  const steps: string[] = [];
  let x = yy;
  if (x % 2 === 1) {
    steps.push(`${yy} is odd → +11 = ${x + 11}`);
    x = x + 11;
  } else {
    steps.push(`${yy} is even → no change`);
  }
  const beforeHalf = x;
  x = x / 2;
  steps.push(`Halve: ${beforeHalf} ÷ 2 = ${x}`);
  if (x % 2 === 1) {
    steps.push(`${x} is odd → +11 = ${x + 11}`);
    x = x + 11;
  } else {
    steps.push(`${x} is even → no change`);
  }
  const r = x % 7;
  steps.push(`Mod 7: ${x} mod 7 = ${r}`);
  const yearCode = (7 - r) % 7;
  steps.push(`Year code = 7 − ${r} = ${yearCode}`);
  return { yearCode, steps };
}

export function randomDate(): GameDate {
  const year = 1700 + Math.floor(Math.random() * 500);
  const month = 1 + Math.floor(Math.random() * 12);
  const day = 1 + Math.floor(Math.random() * daysInMonth(year, month));
  return { year, month, day };
}

export function computeFull(year: number, month: number, day: number): DoomsdayCalc {
  const centuryIdx = centuryAnchorIdx(year);
  const yy = year % 100;
  const { yearCode, steps: yearSteps } = yearCodeOdd11(yy);
  const dday = monthDoomsday(year, month);
  const diffRaw = day - dday;
  const diffMod = ((diffRaw % 7) + 7) % 7;
  const running1 = (centuryIdx + diffMod) % 7;
  const finalIdx = (running1 + yearCode) % 7;
  return { centuryIdx, yy, yearCode, yearSteps, dday, diffRaw, diffMod, running1, finalIdx };
}

export interface WorkingStep {
  text: string;
  bold?: string;
  sub?: string[];
}

export function buildWorkingSteps(year: number, month: number, day: number, calc: DoomsdayCalc): WorkingStep[] {
  const century = Math.floor(year / 100) * 100;
  const monthName = MONTH_NAMES[month - 1];
  const diffSign =
    calc.diffRaw >= 0
      ? `${day} − ${calc.dday} = ${calc.diffRaw}`
      : `${day} − ${calc.dday} = ${calc.diffRaw} → +7 repeatedly → ${calc.diffMod}`;

  return [
    {
      text: `Century number: ${century}s → `,
      bold: `${calc.centuryIdx} (${WEEKDAYS[calc.centuryIdx]})`,
    },
    {
      text: `Offset: ${monthName}'s doomsday is ${month}/${calc.dday}. ${diffSign} → offset = `,
      bold: `${calc.diffMod}`,
    },
    {
      text: `Running total: ${calc.centuryIdx} + ${calc.diffMod} = `,
      bold: `${calc.running1}`,
    },
    {
      text: `Year code for ${calc.yy} (odd+11, last):`,
      sub: calc.yearSteps,
    },
    {
      text: `Add it in: ${calc.running1} + ${calc.yearCode} = ${(calc.running1 + calc.yearCode) % 7} (mod 7).`,
    },
    {
      text: `Name it once: `,
      bold: WEEKDAYS[calc.finalIdx],
    },
  ];
}
