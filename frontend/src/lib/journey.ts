export type JourneyGoal = "savings" | "gift" | "wedding" | "children";
export type JourneyMode = "money" | "grams";

export function planJourney(input: {
  mode: JourneyMode;
  monthly: number;
  months: number;
  ask: number;
}) {
  const safeAsk = input.ask > 0 ? input.ask : 0;
  const gramsPerMonth = input.mode === "grams" ? input.monthly : safeAsk > 0 ? input.monthly / safeAsk : 0;
  const moneyPerMonth = input.mode === "money" ? input.monthly : input.monthly * safeAsk;
  return {
    gramsPerMonth,
    moneyPerMonth,
    totalGrams: gramsPerMonth * input.months,
    totalMoney: moneyPerMonth * input.months,
  };
}
