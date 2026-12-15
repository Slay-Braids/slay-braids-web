import type { Metadata } from "next";
import Link from "next/link";
import { craft, futura, positioning, promise } from "@/content/site";
import { craftClip, studioPhotos } from "@/content/media";
import { LoopVideo, StillPicture } from "@/components/Media";
import { PlayInView } from "@/components/shop/PlayInView";

export const metadata: Metadata = {
  title: "About",
  description: "SLAY BRAIDS: premium look, affordable price. FUTURA, our craft and our studio.",
  alternates: { canonical: "/about" },
};

const pad = (n: number) => String(n).padStart(2, "0");

export default function About() {
  return (
    <div className="page about">
      <header className="about-head">
        <p className="kicker">About SLAY BRAIDS</p>
        <h1 className="page-title">
          {positioning.line1} <em>{positioning.line2}</em>
        </h1>
        <p className="page-lead">
          {positioning.sub} {promise.sub}
        </p>
      </header>

      <section className="about-block" aria-labelledby="craft-title">
        <div className="about-split">
          <div>
            <p className="kicker">The craft</p>
            <h2 id="craft-title" className="section-title">
              {craft.title}
            </h2>
            <p>{craft.text}</p>
          </div>
          <figure className="about-film">
            <LoopVideo clip={craftClip} base="/" />
            <figcaption>{craft.caption}</figcaption>
          </figure>
        </div>
        <ol className="steps">
          {craft.steps.map((st, i) => (
            <li key={st.title} className="step">
              <StillPicture
                still={{ base: `craft-step-${i + 1}`, source: "Drive", alt: st.alt, width: 960, height: 1707 }}
                base="/"
                className="step-media"
                sizes="(max-width: 760px) 46vw, 22vw"
                widths={[480, 960]}
              />
              <span className="step-num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <h3>{st.title}</h3>
              <p>{st.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="about-block" aria-labelledby="futura-title">
        <p className="kicker">{futura.kicker}</p>
        <h2 id="futura-title" className="section-title">
          {futura.name} <span className="by">{futura.by}</span>
        </h2>
        <p className="about-lead">{futura.headline}</p>
        <p>{futura.intro}</p>
        <h3 className="mini-title">{futura.featuresTitle}</h3>
        <ul className="features">
          {futura.features.map((f) => (
            <li key={f.title}>
              <strong>{f.title}</strong>
              <span>{f.text}</span>
            </li>
          ))}
        </ul>
        <p className="source">{futura.source}</p>
        <p>
          <Link href="/collections/futura" className="btn btn-solid">
            Shop FUTURA
          </Link>
        </p>
      </section>

      <section className="about-block" aria-labelledby="studio-title">
        <p className="kicker">The studio edit</p>
        <h2 id="studio-title" className="section-title">
          Braids in full colour
        </h2>
        <ul className="studio-grid">
          {studioPhotos.map((p) => (
            <li key={p.key} className={p.wide ? "is-wide" : undefined}>
              <figure>
                <StillPicture
                  still={{ base: `photo-${p.key}`, source: "Drive", alt: p.alt, width: p.width, height: p.height }}
                  base="/"
                  sizes={p.wide ? "(max-width: 760px) 92vw, 48vw" : "(max-width: 760px) 46vw, 24vw"}
                  widths={[480, 960]}
                />
                <figcaption>{p.alt}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
      <PlayInView />
    </div>
  );
}
