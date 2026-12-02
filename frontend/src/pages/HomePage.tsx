import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { ExperienceFoot } from "../components/ExperienceFoot";
import { PriceBoard } from "../components/PriceBoard";
import { useKiosk } from "../kiosk/context";
import { useLanguage } from "../i18n/context";
import { track, type SpotPrice } from "../lib/api";

export function HomePage() {
  const { boot } = useKiosk();
  const { lang, dir, t } = useLanguage();
  const [prices, setPrices] = useState<SpotPrice | null>(boot?.prices ?? null);
  const copy = t.homePage;
  const showPrices = boot?.settings.showPrices !== false;
  const about = boot?.content.about[lang]?.trim() || copy.intro;

  useEffect(() => {
    track("home");
  }, []);

  useEffect(() => {
    setPrices(boot?.prices ?? null);
  }, [boot]);

  const experiences = [
    { to: "/maze", title: copy.maze, lead: copy.mazeLead, image: "/brand/identity/متاهه.png" },
    { to: "/journey", title: copy.journey, lead: copy.journeyLead, image: "/brand/identity/sabika.png" },
    { to: "/invest", title: copy.invest, lead: copy.investLead, image: "/brand/identity/محاكاة.png" },
  ];

  return (
    <div className="experience">
      <div className="intro intro-home">
        <img className="intro-bar" src="/brand/identity/sabika.png" alt={copy.bar} />
        <div className="intro-copy">
          <h1>{copy.headline}</h1>
          <p>{about}</p>
        </div>
        <img className="intro-bar intro-bar-mirror" src="/brand/identity/sabika.png" alt="" aria-hidden="true" />
      </div>

      {boot && showPrices ? (
        <PriceBoard prices={prices} onPrices={setPrices} unavailable={t.unavailable} />
      ) : null}

      <Link className="knowledge" to="/sharia">
        <span className="knowledge-mark" aria-hidden="true">
          <BookOpen strokeWidth={1.75} />
        </span>
        <span className="knowledge-copy">
          <strong>{copy.knowledge}</strong>
          <span>{copy.knowledgeLead}</span>
        </span>
        <span className="arrow" aria-hidden="true">
          {dir === "rtl" ? <ArrowLeft strokeWidth={1.75} /> : <ArrowRight strokeWidth={1.75} />}
        </span>
      </Link>

      <div className="choices-block">
        <div className="sectionhead">
          <h2>{copy.choose}</h2>
        </div>
        <nav className="experiences" aria-label={copy.experiences}>
          {experiences.map((item) => (
            <Link key={item.to} className="tile" to={item.to}>
              <div className="tile-stage">
                <img className="tile-art" src={item.image} alt="" />
              </div>
              <div className="tile-copy">
                <h3>{item.title}</h3>
                <p>{item.lead}</p>
                <span className="arrow" aria-hidden="true">
                  {dir === "rtl" ? <ArrowLeft strokeWidth={1.75} /> : <ArrowRight strokeWidth={1.75} />}
                </span>
              </div>
            </Link>
          ))}
        </nav>
      </div>
      <ExperienceFoot />
    </div>
  );
}
