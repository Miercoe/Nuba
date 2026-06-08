import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

function dest(role: string) {
  if (role === "admin") return "/admin";
  if (role === "partner") return "/partner";
  return "/portal";
}

export default function Login() {
  const { login, registerPartner } = useAuth();
  const nav = useNavigate();
  const [tab, setTab] = useState<"member" | "partner">("member");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [regMode, setRegMode] = useState(false);

  async function doLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const me = await login(email, password);
      nav(dest(me.role));
    } catch {
      setError("Invalid email or password.");
    } finally {
      setBusy(false);
    }
  }

  async function doRegister(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const me = await registerPartner(name, email, password, company);
      nav(dest(me.role));
    } catch {
      setError("Could not create account. This email may already be registered.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-visual">
        <img src="/media/marbella.jpg" alt="NUBA" />
        <div className="auth-quote">
          <span className="eyebrow">NUBA Members</span>
          <h2 className="display-md" style={{ marginTop: 14 }}>Access to a world<br />most never see.</h2>
        </div>
      </div>

      <div className="auth-form">
        <Link to="/" className="brand" style={{ paddingLeft: 0, fontSize: 20, marginBottom: 40 }}>NUBA</Link>

        <div className="tabs">
          <button className={`tab ${tab === "member" ? "on" : ""}`} onClick={() => { setTab("member"); setError(""); }}>Member Sign In</button>
          <button className={`tab ${tab === "partner" ? "on" : ""}`} onClick={() => { setTab("partner"); setError(""); }}>Partners</button>
        </div>

        {error && <div className="alert err">{error}</div>}

        {tab === "member" && (
          <form onSubmit={doLogin}>
            <p className="muted" style={{ marginBottom: 26, fontSize: "0.9rem" }}>
              For approved clients and concierge team. Use the credentials sent to you upon approval.
            </p>
            <div className="field">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button className="btn" style={{ width: "100%", justifyContent: "center", marginTop: 8 }} disabled={busy}>
              {busy ? "Signing in…" : "Enter"}
            </button>
            <p className="muted" style={{ marginTop: 24, fontSize: "0.85rem" }}>
              Not yet a member? <Link to="/request-access" className="link-underline" style={{ fontSize: 12 }}>Request Access</Link>
            </p>
          </form>
        )}

        {tab === "partner" && !regMode && (
          <form onSubmit={doLogin}>
            <p className="muted" style={{ marginBottom: 26, fontSize: "0.9rem" }}>
              Partner portal — submit inventory, receive leads and track commissions.
            </p>
            <div className="field">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="partner@company.com" required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button className="btn" style={{ width: "100%", justifyContent: "center", marginTop: 8 }} disabled={busy}>
              {busy ? "Signing in…" : "Partner Sign In"}
            </button>
            <p className="muted" style={{ marginTop: 24, fontSize: "0.85rem" }}>
              New partner? <button type="button" className="link-underline" style={{ fontSize: 12, background: "none", border: "none" }} onClick={() => { setRegMode(true); setError(""); }}>Apply to partner</button>
            </p>
          </form>
        )}

        {tab === "partner" && regMode && (
          <form onSubmit={doRegister}>
            <p className="muted" style={{ marginBottom: 26, fontSize: "0.9rem" }}>Create a partner account.</p>
            <div className="field">
              <label>Contact Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="field">
              <label>Company</label>
              <input value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button className="btn" style={{ width: "100%", justifyContent: "center", marginTop: 8 }} disabled={busy}>
              {busy ? "Creating…" : "Create Partner Account"}
            </button>
            <p className="muted" style={{ marginTop: 24, fontSize: "0.85rem" }}>
              Already a partner? <button type="button" className="link-underline" style={{ fontSize: 12, background: "none", border: "none" }} onClick={() => setRegMode(false)}>Sign in</button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
