import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";

const LINKS = [
  { to: "/services", label: "Services" },
  { to: "/destinations", label: "Destinations" },
  { to: "/partners", label: "Partners" },
  { to: "/login", label: "Members" },
];

export default function Nav({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <nav className={`nav ${solid ? "solid" : ""} ${scrolled && !solid ? "scrolled" : ""}`}>
        <Link to="/" className="brand">NUBA</Link>
        <div className="nav-links">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              {l.label}
            </NavLink>
          ))}
          <Link to="/request-access" className="btn btn-sm">Request Access</Link>
        </div>
        <button className="nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Menu">
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {open && (
        <div className="mobile-menu">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}>{l.label}</Link>
          ))}
          <Link to="/request-access" onClick={() => setOpen(false)} style={{ marginTop: 24 }} className="btn">Request Access</Link>
        </div>
      )}
    </>
  );
}
