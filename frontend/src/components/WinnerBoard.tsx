import type { Lang } from "../i18n/messages";
import type { AttemptView } from "../lib/api";
import { formatClock, formatNumber } from "../lib/format";

export function WinnerBoard({ board, lang }: { board: AttemptView[]; lang: Lang }) {
  const labels: Record<number, string> = {
    1: lang === "ar" ? "بطل التحدي" : "Challenge champion",
    2: lang === "ar" ? "المركز الثاني" : "Second place",
    3: lang === "ar" ? "المركز الثالث" : "Third place",
  };
  const tone: Record<number, string> = { 1: "is-first", 2: "is-second", 3: "is-third" };
  const top = board.slice(0, 3).map((entry, index) => ({
    entry,
    place: entry.rank ?? index + 1,
  }));
  const visual = [3, 1, 2]
    .map((place) => top.find((item) => item.place === place))
    .filter((item): item is (typeof top)[number] => item != null);

  return (
    <div className="maze-podium">
      <ol className="maze-podium-row">
        {visual.map(({ entry, place }) => (
          <li key={entry.id} className={tone[place] ?? "is-second"}>
            <span className="maze-medal">{formatNumber(place, lang, 0)}</span>
            <span className="maze-tag">{labels[place] ?? ""}</span>
            <span className="maze-who">{entry.name}</span>
            <bdi className="maze-time" dir="ltr">{entry.timeMs != null ? formatClock(entry.timeMs, lang) : ""}</bdi>
            <span className="maze-step" aria-hidden="true">
              <span>{String(place).padStart(2, "0")}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="maze-podium-base" aria-hidden="true" />
    </div>
  );
}
