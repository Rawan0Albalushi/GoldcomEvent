function localeOf(lang) {
    return lang === "ar" ? "ar-SA" : "en-US";
}
function numeric(lang, options) {
    return new Intl.NumberFormat(localeOf(lang), { numberingSystem: "latn", ...options });
}
export function formatNumber(value, lang, digits) {
    return numeric(lang, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    }).format(value);
}
export function formatMoney(value, lang, digits = 3) {
    const unit = lang === "ar" ? "ر.ع." : "OMR";
    return `${formatNumber(value, lang, digits)} ${unit}`;
}
export function formatClock(ms, lang) {
    const total = Math.max(0, Math.round(ms / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    const minuteText = numeric(lang, {
        maximumFractionDigits: 0,
        useGrouping: false,
    }).format(minutes);
    const secondText = numeric(lang, {
        minimumIntegerDigits: 2,
        maximumFractionDigits: 0,
        useGrouping: false,
    }).format(seconds);
    return `${minuteText}:${secondText}`;
}
export function formatSignedMoney(value, lang) {
    if (value > 0)
        return `+${formatMoney(value, lang)}`;
    return formatMoney(value, lang);
}
export function formatPercent(value, lang, digits = 1, signed = false) {
    const symbol = lang === "ar" ? "٪" : "%";
    const sign = signed && value > 0 ? "+" : "";
    return `${sign}${formatNumber(value, lang, digits)}${symbol}`;
}
export function formatYear(year, lang) {
    return numeric(lang, {
        useGrouping: false,
        maximumFractionDigits: 0,
    }).format(year);
}
export function formatMonth(year, month, lang) {
    return new Intl.DateTimeFormat(localeOf(lang), {
        numberingSystem: "latn",
        month: "long",
        year: "numeric",
    }).format(new Date(year, month - 1, 1));
}
export function formatDateTime(value) {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Muscat",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).formatToParts(new Date(value));
    const part = (type) => parts.find((item) => item.type === type)?.value ?? "";
    return `${part("day")}/${part("month")}/${part("year")} ${part("hour")}:${part("minute")}`;
}
export function formatAxis(value, lang) {
    if (Math.abs(value) >= 10000) {
        return numeric(lang, {
            notation: "compact",
            maximumFractionDigits: 1,
        }).format(value);
    }
    return formatNumber(value, lang, 0);
}
