export type FrequencyInput = {
  orders: number;
  customers: number;
  repeat: number;
  days: number;
  aov: number;
};

export type FrequencyTone = "excellent" | "good" | "poor";

export type FrequencyResult = {
  frequency: number;
  repeatRate: number;
  gapDays: number | null;
  yearly: number;
  annualValue: number;
  tone: FrequencyTone;
  repeatExceeds: boolean;
  ordersBelowCustomers: boolean;
};

export function calcFrequency(input: FrequencyInput): FrequencyResult {
  const customers = input.customers;
  const frequency = input.orders / customers;
  const repeatRate = Math.min(100, (input.repeat / customers) * 100);
  const gapDays = frequency > 0 ? input.days / frequency : null;
  const yearly = (frequency * 365) / input.days;

  let tone: FrequencyTone = "poor";
  if (repeatRate >= 40) tone = "excellent";
  else if (repeatRate >= 25) tone = "good";

  return {
    frequency,
    repeatRate,
    gapDays,
    yearly,
    annualValue: yearly * input.aov,
    tone,
    repeatExceeds: input.repeat > customers,
    ordersBelowCustomers: input.orders < customers,
  };
}
