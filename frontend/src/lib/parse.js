export function parseNum(value) {
    if (value.trim() === "")
        return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}
