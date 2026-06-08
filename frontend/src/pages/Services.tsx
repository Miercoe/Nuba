import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import Reveal from "../components/Reveal";
import { SERVICES } from "../data";

const DETAIL: Record<string, string> = {
  "Luxury Villas": "Off-market estates and residences, fully staffed, in the world's most private enclaves.",
  "Private Aviation": "Light jets to heavy long-range and helicopters — sourced, vetted and arranged door to door.",
  "Yachts": "Day boats, sailing yachts and crewed superyachts with bespoke itineraries across the Mediterranean and Gulf.",
  "Nightlife Access": "The tables, booths and after-hours rooms that don't take reservations — held in your name.",
  "Restaurants": "Michelin tables, private dining rooms and chef's tables, secured when others are told no.",
  "Luxury Transport": "Chauffeured fleets, supercars and discreet close protection on the ground, everywhere you go.",
  "Events": "Grand Prix, Cannes, fashion weeks, galas and private moments — access and hospitality arranged.",
  "Lifestyle Experiences": "Wholly bespoke journeys conceived around you. If it can be imagined, we will arrange it.",
};

export default function Services() {
  return (
    <Layout solidNav>
      <section className="section" style={{ paddingTop: "clamp(120px, 16vw, 220px)" }}>
        <div className="container">
          <Reveal><span className="eyebrow">Services</span></Reveal>
          <Reveal delay={120}>
            <h1 className="display-lg" style={{ marginTop: 24, maxWidth: "18ch" }}>
              One network. Every detail, arranged.
            </h1>
          </Reveal>
          <Reveal delay={220}>
            <p className="lede" style={{ marginTop: 28 }}>
              From the villa you arrive at to the table you finish the night at, NUBA is a single point of
              access to the people, places and experiences reserved for very few.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          {SERVICES.map((s, i) => (
            <Reveal key={s.no}>
              <div className="feature-split" style={{ padding: "34px 0", borderTop: "1px solid var(--line)" }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
                  <span className="svc-no" style={{ fontSize: 14 }}>{s.no}</span>
                  <h2 className="display-md">{s.title}</h2>
                </div>
                <p className="muted" style={{ alignSelf: "center" }}>{DETAIL[s.title] ?? s.text}</p>
              </div>
              {i === SERVICES.length - 1 && <div className="divider" />}
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container center">
          <Reveal><h2 className="display-md" style={{ maxWidth: "20ch", margin: "0 auto" }}>Tell us what you need. We will arrange the rest.</h2></Reveal>
          <Reveal delay={160}>
            <div style={{ marginTop: 36 }}>
              <Link to="/request-access" className="btn">Request Access</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
