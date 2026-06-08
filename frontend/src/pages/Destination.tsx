import { Link, Navigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import Reveal from "../components/Reveal";
import { DESTINATIONS } from "../data";

export default function Destination() {
  const { slug } = useParams();
  const d = DESTINATIONS.find((x) => x.slug === slug);
  if (!d) return <Navigate to="/destinations" replace />;

  const idx = DESTINATIONS.findIndex((x) => x.slug === slug);
  const next = DESTINATIONS[(idx + 1) % DESTINATIONS.length];

  return (
    <Layout solidNav>
      <section className="page-hero">
        <img src={d.image} alt={d.name} />
        <div className="ph-grad" />
        <div className="container">
          <Reveal><span className="eyebrow">{d.country}</span></Reveal>
          <Reveal delay={120}><h1 className="display-xl" style={{ marginTop: 18 }}>{d.name}</h1></Reveal>
          <Reveal delay={220}><p className="lede" style={{ marginTop: 18 }}>{d.tagline}</p></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="feature-split">
            <div>
              <Reveal><span className="eyebrow">The Place</span></Reveal>
              <Reveal delay={120}>
                <h2 className="display-md" style={{ margin: "20px 0 26px" }}>{d.signature}</h2>
              </Reveal>
              <div className="prose">
                {d.intro.map((p, i) => (
                  <Reveal key={i} delay={180 + i * 80} as="p">{p}</Reveal>
                ))}
              </div>
              <Reveal delay={360}>
                <div style={{ marginTop: 24 }}>
                  <Link to="/request-access" className="btn">Request {d.name}</Link>
                </div>
              </Reveal>
            </div>
            <Reveal delay={120}>
              <div className="feature-img"><img src={d.image} alt={d.name} /></div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="sec-head">
            <div>
              <span className="eyebrow">What We Arrange</span>
              <h2 className="display-md" style={{ marginTop: 16 }}>In {d.name}</h2>
            </div>
          </div>
          <div className="exp-list">
            {d.experiences.map((e, i) => (
              <Reveal key={i} className="exp" delay={(i % 2) * 90}>
                <span className="eyebrow">{e.eyebrow}</span>
                <h4>{e.title}</h4>
                <p>{e.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          <div>
            <span className="eyebrow">Next Destination</span>
            <h2 className="display-md" style={{ marginTop: 14 }}>{next.name}</h2>
          </div>
          <Link to={`/destinations/${next.slug}`} className="link-underline">Continue</Link>
        </div>
      </section>
    </Layout>
  );
}
