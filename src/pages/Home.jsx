import { Link } from "react-router-dom";
import { useT } from "../i18n";
import { PLANS } from "../data";
import { TikTok, WhatsApp } from "../layouts";

const WHY_ICONS = {
  1: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  2: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  3: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  ),
  4: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M17 7h4v4" />
    </svg>
  ),
  5: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  6: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
};

export default function Home() {
  const { t, kz } = useT();
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">{t("brand.tag")}</p>
          <h1>{t("hero.title")}</h1>
          <p className="lead">{t("hero.sub")}</p>
          <div className="actions">
            <Link className="btn gold" to="/register">{t("hero.cta")}</Link>
            <WhatsApp />
          </div>
        </div>
        <ul className="facts">
          {[1, 2, 3].map((n) => <li key={n}>{t("how." + n)}</li>)}
        </ul>
      </section>

      <section className="block">
        <h2>{t("plans.title")}</h2>
        <div className="plans">
          {PLANS.map((p) => (
            <article key={p.id} className={"plan " + p.color}>
              <h3>{t("plan." + p.id)}</h3>
              <p>{t(`plan.${p.id}.d`)}</p>
              {p.subjects.length > 0 && <p className="chips">{p.subjects.map((s) => <span key={s}>{t("subj." + s)}</span>)}</p>}
              <dl>
                <div><dt>{t("monthly")}</dt><dd>{kz(p.monthly)}</dd></div>
                <div><dt>{t("enrollment")}</dt><dd>{kz(p.enrollment)}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="block alt">
        <h2>{t("why.title")}</h2>
        <div className="why">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <article key={n} className="why-card">
              <div className="why-head">
                <span className="why-icon" aria-hidden="true">{WHY_ICONS[n]}</span>
                <span className="why-num">0{n}</span>
              </div>
              <h3>{t("why." + n)}</h3>
              <p>{t(`why.${n}.d`)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="band">
        <h2>{t("cta.band")}</h2>
        <div className="band-actions">
          <WhatsApp big />
          <TikTok big />
        </div>
      </section>
    </>
  );
}
