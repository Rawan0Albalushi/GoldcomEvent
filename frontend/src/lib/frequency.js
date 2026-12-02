export function calcFrequency(input) {
    const customers = input.customers;
    const frequency = input.orders / customers;
    const repeatRate = Math.min(100, (input.repeat / customers) * 100);
    const gapDays = frequency > 0 ? input.days / frequency : null;
    const yearly = (frequency * 365) / input.days;
    let tone = "poor";
    if (repeatRate >= 40)
        tone = "excellent";
    else if (repeatRate >= 25)
        tone = "good";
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
