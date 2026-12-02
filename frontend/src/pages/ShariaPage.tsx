import { useId, useState, type KeyboardEvent } from "react";
import { Coins, Fingerprint, HandCoins, Scale, Warehouse, type LucideIcon } from "lucide-react";
import { useLanguage } from "../i18n/context";
import type { ShariaTopicId } from "../i18n/messages";

const topics: { id: ShariaTopicId; icon: LucideIcon }[] = [
  { id: "possession", icon: HandCoins },
  { id: "allocation", icon: Fingerprint },
  { id: "zakat", icon: Coins },
  { id: "storage", icon: Warehouse },
  { id: "sale", icon: Scale },
];

export function ShariaPage() {
  const { dir, t } = useLanguage();
  const copy = t.sharia;
  const baseId = useId();
  const [topic, setTopic] = useState<ShariaTopicId>("possession");
  const selected = topics.find((item) => item.id === topic) ?? topics[0];
  const answers = copy.entries[selected.id];

  function onTopicKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const nextKey = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const prevKey = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = topics.length - 1;
    else if (event.key === "ArrowDown" || event.key === nextKey) next = (index + 1) % topics.length;
    else if (event.key === "ArrowUp" || event.key === prevKey) next = (index - 1 + topics.length) % topics.length;
    else return;

    event.preventDefault();
    const id = topics[next].id;
    setTopic(id);
    document.getElementById(`${baseId}-${id}`)?.focus();
  }

  return (
    <div className="experience sharia-page">
      <div className="intro">
        <h1>{copy.title}</h1>
        <p>{copy.lead}</p>
      </div>

      <div className="sharia-desk">
        <div className="sharia-topics" role="tablist" aria-label={copy.topicsLabel} aria-orientation="vertical">
          {topics.map((item, index) => {
            const active = item.id === selected.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                id={`${baseId}-${item.id}`}
                type="button"
                role="tab"
                className="sharia-topic"
                aria-selected={active}
                aria-controls={`${baseId}-panel`}
                tabIndex={active ? 0 : -1}
                onClick={() => setTopic(item.id)}
                onKeyDown={(event) => onTopicKey(event, index)}
              >
                <Icon aria-hidden="true" strokeWidth={1.75} />
                {copy.topics[item.id]}
              </button>
            );
          })}
        </div>

        <div
          key={selected.id}
          id={`${baseId}-panel`}
          className="sharia-sheet"
          role="tabpanel"
          aria-labelledby={`${baseId}-${selected.id}`}
          tabIndex={0}
        >
          <h2>{copy.topics[selected.id]}</h2>
          {answers.map((item) => (
            <article key={item.question} className="sharia-qa">
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
