import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function DashHeader({ label }: { label: string }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <div className="dash-top">
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <Link to="/" className="brand">NUBA</Link>
        <span className="eyebrow" style={{ letterSpacing: "0.28em" }}>{label}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <span className="muted" style={{ fontSize: "0.85rem", display: "inline-flex", gap: 8, alignItems: "center" }}>
          {user?.name}
          {user?.vip_tier && user.vip_tier !== "Standard" && (
            <span className={`badge ${user.vip_tier === "Ultra VIP" ? "ultra" : "vip"}`}>{user.vip_tier}</span>
          )}
        </span>
        <button className="link-underline" style={{ background: "none", border: "none" }} onClick={() => { logout(); nav("/"); }}>
          Sign Out
        </button>
      </div>
    </div>
  );
}
