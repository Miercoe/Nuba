import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import Reveal from "../components/Reveal";

const POINTS = [
  { no: "01", title: "Submit Inventory", text: "List villas, yachts, events and experiences into a private, vetted network." },
  { no: "02", title: "Receive Qualified Leads", text: "Reach an audience of approved members with real intent and means." },
  { no: "03", title: "Track Commissions", text: "Transparent tracking of every lead and the commission it earns." },
  { no: "04", title: "Stay Discreet", text: "Your inventory is shown only to members. No public listings, ever." },
];

export default function Partners() {
  return (
    <Layout solidNav>
      <section className="page-hero">
        <img src="/media/yacht.jpg" alt="Partners" />
        <div className="ph-grad" />
        <div className="container">
          <Reveal><span className="eyebrow">For Partners</span></Reveal>
          <Reveal delay={120}><h1 className="display-lg" style={{ marginTop: 16, maxWidth: "18ch" }}>Place your inventory before the right few.</h1></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <p className="lede" style={{ maxWidth: "60ch" }}>
              NUBA partners with the world's finest villa owners, charter companies, venues and experience
              creators. Join a private network and reach members who expect — and can afford — the very best.
            </p>
          </Reveal>
          <div className="exp-list" style={{ marginTop: 56 }}>
            {POINTS.map((p, i) => (
              <Reveal key={p.no} className="exp" delay={(i % 2) * 90}>
                <span className="eyebrow">{p.no}</span>
                <h4>{p.title}</h4>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </div>
          <Reveal delay={120}>
            <div style={{ marginTop: 48, display: "flex", gap: 16, flexWrap: "wrap" }}>
              <Link to="/login" className="btn">Partner Portal</Link>
              <Link to="/login" className="btn btn-outline">Apply to Partner</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
