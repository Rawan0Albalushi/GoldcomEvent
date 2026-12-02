const WIDE_WHITE = "/brand/logo/goldcom-wide-white.png";
const WIDE_BLACK = "/brand/logo/goldcom-wide-black.png";
export function brandLogo(url, tone) {
    if (!url || url.endsWith("goldcom-wordmark.png")) {
        return tone === "dark" ? WIDE_WHITE : WIDE_BLACK;
    }
    return url;
}
