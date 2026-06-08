import { useEffect, useRef, useState, useCallback } from "react";
import DashHeader from "../../components/DashHeader";
import { api } from "../../api";

type Req = { id: number; destination: string; status: string; guests: number; date_from: string; date_to: string; services: string; budget_range: string; vip_tier: string; created_at: string };
type Msg = { id: number; sender_role: string; sender_name: string; body: string; created_at: string };
type Proposal = { id: number; title: string; summary: string; price: string; status: string };
type Doc = { id: number; filename: string; uploaded_by: string; created_at: string };

function badgeClass(s: string) { return s.replace(/\s/g, "."); }

const STEPS = ["New", "Reviewing", "Approved", "Confirmed", "Completed"];

export default function ClientPortal() {
  const [reqs, setReqs] = useState<Req[]>([]);
  const [user, setUser] = useState<{ name: string; vip_tier: string } | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  const load = useCallback(() => {
    api.get("/api/portal/overview").then((r) => { setReqs(r.data.requests); setUser(r.data.user); });
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <div className="dash">
      <DashHeader label="Client Portal" />
      <div className="dash-body" style={{ maxWidth: 980, margin: "0 auto" }}>
        <span className="eyebrow">Welcome back</span>
        <h1 className="display-md" style={{ marginTop: 12, marginBottom: 6 }}>{user?.name}</h1>
        <p className="muted" style={{ marginBottom: 40 }}>
          {user?.vip_tier && user.vip_tier !== "Standard"
            ? `As an ${user.vip_tier} member, your requests receive priority handling.`
            : "Track your requests, exchange messages with your concierge and confirm proposals."}
        </p>

        {reqs.length === 0 && <div className="portal-card"><p className="muted">No active requests yet. Your concierge will be in touch.</p></div>}

        {reqs.map((r) => (
          <div key={r.id}>
            <div className="portal-card" onClick={() => setOpen(open === r.id ? null : r.id)} style={{ cursor: "pointer" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                <div>
                  <span className="eyebrow">{r.destination || "Bespoke Request"}</span>
                  <h3 style={{ fontSize: "1.5rem", marginTop: 8 }}>{r.services || "Private Request"}</h3>
                  <p className="muted" style={{ fontSize: "0.85rem", marginTop: 6 }}>
                    {r.guests} guests · {r.date_from || "dates TBC"} {r.date_to ? `→ ${r.date_to}` : ""} · {r.budget_range || "—"}
                  </p>
                </div>
                <span className={`badge ${badgeClass(r.status)}`}>{r.status}</span>
              </div>
              <Tracker status={r.status} />
            </div>
            {open === r.id && <RequestPanel id={r.id} onChange={load} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function Tracker({ status }: { status: string }) {
  const isRejected = status === "Rejected";
  const isWaiting = status === "Waiting List";
  const activeIdx = STEPS.indexOf(status);
  if (isRejected || isWaiting) {
    return <div className="muted" style={{ marginTop: 18, fontSize: "0.85rem" }}>{isWaiting ? "Access is currently limited — you are on the waiting list." : "This request is closed."}</div>;
  }
  return (
    <div className="steps" style={{ marginTop: 24, marginBottom: 4 }}>
      {STEPS.map((s, i) => (
        <div key={s} className={`step-dot ${i === activeIdx ? "active" : ""} ${i < activeIdx ? "done" : ""}`}>{s}</div>
      ))}
    </div>
  );
}

function RequestPanel({ id, onChange }: { id: number; onChange: () => void }) {
  const [data, setData] = useState<{ messages: Msg[]; proposals: Proposal[]; documents: Doc[] } | null>(null);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => { api.get(`/api/portal/requests/${id}`).then((r) => setData(r.data)); }, [id]);
  useEffect(() => { load(); }, [load]);
  if (!data) return null;

  async function send() { if (!msg.trim()) return; await api.post(`/api/portal/requests/${id}/messages`, { body: msg }); setMsg(""); load(); }
  async function confirm(pid: number) { await api.post(`/api/portal/proposals/${pid}/confirm`); load(); onChange(); }
  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const fd = new FormData(); fd.append("file", file);
    await api.post(`/api/portal/requests/${id}/documents`, fd); load();
  }

  return (
    <div className="portal-card" style={{ background: "var(--black-2)", marginBottom: 24 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 28 }}>
        <div>
          <div className="section-label" style={{ marginTop: 0 }}>Proposals</div>
          {data.proposals.length === 0 && <p className="muted" style={{ fontSize: "0.85rem" }}>No proposals yet. Your concierge is curating options.</p>}
          {data.proposals.map((p) => (
            <div key={p.id} className="note-item">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <strong>{p.title}</strong>
                <span className="muted">{p.price}</span>
              </div>
              <div className="muted" style={{ fontSize: "0.85rem", margin: "6px 0 10px" }}>{p.summary}</div>
              {p.status === "Confirmed"
                ? <span className="badge Confirmed">Confirmed</span>
                : <button className="btn btn-sm" onClick={() => confirm(p.id)}>Confirm This Proposal</button>}
            </div>
          ))}
        </div>

        <div>
          <div className="section-label" style={{ marginTop: 0 }}>Chat with NUBA</div>
          <div className="chat-box">
            {data.messages.length === 0 && <p className="muted" style={{ fontSize: "0.85rem" }}>Start a conversation with your concierge.</p>}
            {data.messages.map((m) => (
              <div key={m.id} className={`chat-row ${m.sender_role === "client" ? "me" : "them"}`}>
                <div className="who">{m.sender_role === "client" ? "You" : "NUBA Concierge"}</div>
                {m.body}
              </div>
            ))}
          </div>
          <div className="chat-input">
            <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Type a message…" onKeyDown={(e) => e.key === "Enter" && send()} />
            <button className="btn btn-sm" onClick={send}>Send</button>
          </div>
        </div>

        <div>
          <div className="section-label" style={{ marginTop: 0 }}>Documents</div>
          {data.documents.map((d) => (
            <div key={d.id} className="note-item" style={{ display: "flex", justifyContent: "space-between" }}>
              <span>{d.filename}</span>
              <span className="muted" style={{ fontSize: "0.78rem" }}>{d.uploaded_by}</span>
            </div>
          ))}
          <div className="file-drop" style={{ marginTop: 10 }} onClick={() => fileRef.current?.click()}>Upload a document</div>
          <input ref={fileRef} type="file" hidden onChange={upload} />
        </div>
      </div>
    </div>
  );
}
