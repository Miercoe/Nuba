import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import Reveal from "../components/Reveal";
import { DESTINATIONS, SERVICES } from "../data";

const MARQUEE = [
  "Marbella", "Ibiza", "Monaco", "Dubai", "Malta", "Saint-Tropez", "Mykonos",
  "Private Aviation", "Yachts", "Villas", "Nightlife", "Bespoke Experiences",
];

export default function Home() {
  return (
    <Layout>
      {/* HERO */}
      <section className="hero">
        <video
          className="hero-media"
          src="/media/hero.mp4"
          poster="/media/hero-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="hero-overlay" />
        <div className="hero-inner">
          <div className="container">
            <Reveal>
              <span className="eyebrow">By Invitation Only</span>
            </Reveal>
            <Reveal delay={120}>
              <h1 className="display-xl" style={{ marginTop: 22 }}>Private Access.<br />Worldwide.</h1>
            </Reveal>
            <Reveal delay={240}>
              <p className="lede hero-sub">
                Curated stays, private aviation, nightlife, yachts and extraordinary experiences —
                arranged with absolute discretion.
              </p>
            </Reveal>
            <Reveal delay={360}>
              <div className="hero-actions">
                <Link to="/request-access" className="btn">Request Access</Link>
                <Link to="/destinations" className="btn btn-outline">Explore Destinations</Link>
              </div>
            </Reveal>
          </div>
        </div>
        <div className="hero-scroll"><span />Scroll</div>
      </section>

      {/* MARQUEE / TRUST */}
      <div className="marquee">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => <span key={i}>{m}</span>)}
        </div>
      </div>

      {/* MANIFESTO */}
      <section className="section">
        <div className="container">
          <Reveal>
            <span className="eyebrow">The Network</span>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="display-lg" style={{ marginTop: 26, maxWidth: "20ch" }}>
              Not a travel agency. A way of moving through the world.
            </h2>
          </Reveal>
          <Reveal delay={220}>
            <p className="lede" style={{ marginTop: 30 }}>
              NUBA is an invitation-based lifestyle network. We do not sell trips — we grant access. To the
              villas that never list, the tables that never open, the moments most never see. Membership is
              considered, private and deliberately limited.
            </p>
          </Reveal>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section-tight">
        <div className="container">
          <div className="sec-head">
            <div>
              <span className="eyebrow">What We Arrange</span>
              <h2 className="display-md" style={{ marginTop: 16 }}>A single point of access.</h2>
            </div>
            <Link to="/services" className="link-underline">All Services</Link>
          </div>
        </div>
        <div className="container">
          <div className="svc-grid">
            {SERVICES.map((s, i) => (
              <Reveal key={s.no} className="svc" delay={(i % 4) * 80}>
                <span className="svc-no">{s.no}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURE SPLIT */}
      <section className="section">
        <div className="container">
          <div className="feature-split">
            <Reveal>
              <div className="feature-img"><img src="/media/villa.jpg" alt="Private villa" /></div>
            </Reveal>
            <div>
              <Reveal><span className="eyebrow">The Standard</span></Reveal>
              <Reveal delay={120}>
                <h2 className="display-md" style={{ margin: "20px 0 24px" }}>
                  Considered. Discreet. Without compromise.
                </h2>
              </Reveal>
              <Reveal delay={200}>
                <p className="muted" style={{ marginBottom: 18 }}>
                  Every request is handled by a dedicated concierge who knows the residents, the captains and
                  the maître d's by name. Nothing is outsourced. Nothing is left to chance.
                </p>
              </Reveal>
              <Reveal delay={280}>
                <p className="muted">
                  From a last-minute jet to a villa held off-market, we operate quietly in the background so
                  your time is spent only on what matters.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section className="section-tight">
        <div className="container">
          <div className="sec-head">
            <div>
              <span className="eyebrow">Where We Operate</span>
              <h2 className="display-md" style={{ marginTop: 16 }}>Seven destinations. One network.</h2>
            </div>
            <Link to="/destinations" className="link-underline">View All</Link>
          </div>
          <div className="dest-grid">
            {DESTINATIONS.map((d, i) => (
              <Reveal key={d.slug} delay={(i % 3) * 90}>
                <Link to={`/destinations/${d.slug}`} className="dest-card">
                  <img src={d.image} alt={d.name} loading="lazy" />
                  <div className="dest-grad" />
                  <div className="dest-meta">
                    <span className="eyebrow">{d.country}</span>
                    <h3>{d.name}</h3>
                  </div>
                </Link>
              </Reveal>
            ))}
            <Reveal delay={0}>
              <Link to="/request-access" className="dest-card" style={{ background: "var(--black-2)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--line)" }}>
                <div className="center" style={{ padding: 24 }}>
                  <span className="eyebrow">More on request</span>
                  <h3 style={{ marginTop: 12, fontSize: "1.5rem" }}>Anywhere you need</h3>
                  <span className="link-underline" style={{ marginTop: 16, display: "inline-block" }}>Enquire</span>
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="section-tight">
        <div className="container">
          <div className="stats">
            <div className="stat"><div className="num">7</div><div className="lbl">Destinations</div></div>
            <div className="stat"><div className="num">24/7</div><div className="lbl">Concierge</div></div>
            <div className="stat"><div className="num">100%</div><div className="lbl">By Invitation</div></div>
            <div className="stat"><div className="num">∞</div><div className="lbl">Possibilities</div></div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container center">
          <Reveal><span className="eyebrow">Access Is Currently Limited</span></Reveal>
          <Reveal delay={120}>
            <h2 className="display-lg" style={{ margin: "26px auto 0", maxWidth: "16ch" }}>
              Apply to join the network.
            </h2>
          </Reveal>
          <Reveal delay={220}>
            <p className="lede" style={{ margin: "26px auto 0", textAlign: "center" }}>
              Membership is reviewed personally. Submit a private request and our concierge will be in touch.
            </p>
          </Reveal>
          <Reveal delay={320}>
            <div style={{ marginTop: 40 }}>
              <Link to="/request-access" className="btn">Request Access</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
