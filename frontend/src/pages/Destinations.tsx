import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import Reveal from "../components/Reveal";
import { DESTINATIONS } from "../data";

export default function Destinations() {
  return (
    <Layout solidNav>
      <section className="section" style={{ paddingTop: "clamp(120px, 16vw, 220px)", paddingBottom: "clamp(40px, 6vw, 80px)" }}>
        <div className="container">
          <Reveal><span className="eyebrow">Destinations</span></Reveal>
          <Reveal delay={120}>
            <h1 className="display-lg" style={{ marginTop: 24, maxWidth: "16ch" }}>
              Seven worlds, opened privately.
            </h1>
          </Reveal>
          <Reveal delay={220}>
            <p className="lede" style={{ marginTop: 28 }}>
              Each destination is held by people who live it — the residents, captains and insiders who make
              access effortless. Choose where, and we arrange the rest.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="dest-grid">
            {DESTINATIONS.map((d, i) => (
              <Reveal key={d.slug} delay={(i % 3) * 80}>
                <Link to={`/destinations/${d.slug}`} className="dest-card">
                  <img src={d.image} alt={d.name} loading="lazy" />
                  <div className="dest-grad" />
                  <div className="dest-meta">
                    <span className="eyebrow">{d.country}</span>
                    <h3>{d.name}</h3>
                    <p className="muted" style={{ marginTop: 6, fontSize: "0.85rem" }}>{d.signature}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
