import { Link } from "react-router-dom";
import { DESTINATIONS } from "../data";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="brand">NUBA</div>
            <p className="muted" style={{ maxWidth: "34ch", fontSize: "0.92rem" }}>
              An invitation-only network for those who move through the world differently. Private access,
              worldwide.
            </p>
          </div>
          <div className="footer-col">
            <h4>Network</h4>
            <Link to="/services">Services</Link>
            <Link to="/destinations">Destinations</Link>
            <Link to="/request-access">Request Access</Link>
            <Link to="/partners">Partners</Link>
          </div>
          <div className="footer-col">
            <h4>Destinations</h4>
            {DESTINATIONS.slice(0, 5).map((d) => (
              <Link key={d.slug} to={`/destinations/${d.slug}`}>{d.name}</Link>
            ))}
          </div>
          <div className="footer-col">
            <h4>Members</h4>
            <Link to="/login">Client Portal</Link>
            <Link to="/login">Partner Portal</Link>
            <Link to="/login">Concierge</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} NUBA — Private Access. Worldwide.</span>
          <span>Marbella · Ibiza · Monaco · Dubai · Malta · Saint-Tropez · Mykonos</span>
        </div>
      </div>
    </footer>
  );
}
