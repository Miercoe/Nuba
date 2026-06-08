import { useEffect, useState, useCallback } from "react";
import DashHeader from "../../components/DashHeader";
import { api } from "../../api";

const STATUSES = ["New", "Reviewing", "Approved", "Rejected", "Waiting List", "Confirmed", "Completed"];
const TIERS = ["Standard", "VIP", "Ultra VIP"];

type Req = {
  id: number; full_name: string; email: string; phone: string; destination: string;
  date_from: string; date_to: string; guests: number; budget_range: string; services: string;
  notes: string; status: string; vip_tier: string; assigned_to: string; contacted: boolean;
  created_at: string;
};
type Note = { id: number; author: string; body: string; created_at: string };
type Msg = { id: number; sender_role: string; sender_name: string; body: string; created_at: string };
type Proposal = { id: number; title: string; summary: string; price: string; status: string };
type Stats = { total: number; by_status: Record<string, number>; vip: number; partners: number; inventory: number };

function badgeClass(s: string) { return s.replace(/\s/g, "."); }

export default function AdminDashboard() {
  const [tab, setTab] = useState<"requests" | "inventory" | "emails">("requests");
  const [stats, setStats] = useState<Stats | null>(null);
  const [rows, setRows] = useState<Req[]>([]);
  const [q, setQ] = useState("");
  const [statusF, setStatusF] = useState("");
  const [vipF, setVipF] = useState("");
  const [sel, setSel] = useState<number | null>(null);

  const loadStats = useCallback(() => { api.get<Stats>("/api/admin/stats").then((r) => setStats(r.data)); }, []);
  const loadRows = useCallback(() => {
    api.get<Req[]>("/api/admin/requests", { params: { q: q || undefined, status: statusF || undefined, vip: vipF || undefined } })
      .then((r) => setRows(r.data));
  }, [q, statusF, vipF]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { const t = setTimeout(loadRows, 200); return () => clearTimeout(t); }, [loadRows]);

  return (
    <div className="dash">
      <DashHeader label="Concierge" />
      <div className="dash-body">
        {stats && (
          <div className="dash-cards">
            <div className="dcard"><div className="num">{stats.total}</div><div className="lbl">Total Requests</div></div>
            <div className="dcard"><div className="num">{stats.by_status["New"] ?? 0}</div><div className="lbl">New</div></div>
            <div className="dcard"><div className="num">{stats.by_status["Reviewing"] ?? 0}</div><div className="lbl">Reviewing</div></div>
            <div className="dcard"><div className="num">{stats.by_status["Approved"] ?? 0}</div><div className="lbl">Approved</div></div>
            <div className="dcard"><div className="num">{stats.by_status["Waiting List"] ?? 0}</div><div className="lbl">Waitlist</div></div>
            <div className="dcard"><div className="num">{stats.vip}</div><div className="lbl">VIP Clients</div></div>
          </div>
        )}

        <div className="tabs">
          <button className={`tab ${tab === "requests" ? "on" : ""}`} onClick={() => setTab("requests")}>Requests</button>
          <button className={`tab ${tab === "inventory" ? "on" : ""}`} onClick={() => setTab("inventory")}>Inventory</button>
          <button className={`tab ${tab === "emails" ? "on" : ""}`} onClick={() => setTab("emails")}>Emails</button>
        </div>

        {tab === "requests" && (
          <>
            <div className="toolbar">
              <input placeholder="Search name, email, destination…" value={q} onChange={(e) => setQ(e.target.value)} />
              <select value={statusF} onChange={(e) => setStatusF(e.target.value)}>
                <option value="">All Statuses</option>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={vipF} onChange={(e) => setVipF(e.target.value)}>
                <option value="">All Tiers</option>
                {TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <span className="muted" style={{ marginLeft: "auto", fontSize: "0.85rem" }}>{rows.length} shown</span>
            </div>

            <table className="lux">
              <thead>
                <tr><th>Applicant</th><th>Destination</th><th>Guests</th><th>Budget</th><th>Tier</th><th>Status</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} onClick={() => setSel(r.id)}>
                    <td data-label="Applicant">
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <span>{r.full_name}</span>
                        <span className="muted" style={{ fontSize: "0.78rem" }}>{r.email}</span>
                      </div>
                    </td>
                    <td data-label="Destination">{r.destination || "—"}</td>
                    <td data-label="Guests">{r.guests}</td>
                    <td data-label="Budget">{r.budget_range || "—"}</td>
                    <td data-label="Tier">{r.vip_tier !== "Standard" ? <span className={`badge ${r.vip_tier === "Ultra VIP" ? "ultra" : "vip"}`}>{r.vip_tier}</span> : <span className="muted">—</span>}</td>
                    <td data-label="Status"><span className={`badge ${badgeClass(r.status)}`}>{r.status}</span></td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={6} className="muted" style={{ textAlign: "center", padding: 40 }}>No requests found.</td></tr>}
              </tbody>
            </table>
          </>
        )}

        {tab === "inventory" && <InventoryTab />}
        {tab === "emails" && <EmailsTab />}
      </div>

      {sel !== null && (
        <RequestDrawer id={sel} onClose={() => setSel(null)} onChange={() => { loadRows(); loadStats(); }} />
      )}
    </div>
  );
}

function RequestDrawer({ id, onClose, onChange }: { id: number; onClose: () => void; onChange: () => void }) {
  const [data, setData] = useState<{ request: Req; notes: Note[]; messages: Msg[]; proposals: Proposal[] } | null>(null);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [pTitle, setPTitle] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pSummary, setPSummary] = useState("");
  const [flash, setFlash] = useState("");

  const load = useCallback(() => { api.get(`/api/admin/requests/${id}`).then((r) => setData(r.data)); }, [id]);
  useEffect(() => { load(); }, [load]);

  if (!data) return (<><div className="drawer-scrim" onClick={onClose} /><div className="drawer"><div className="loader">Loading</div></div></>);
  const r = data.request;

  async function patch(body: Record<string, unknown>) {
    const res = await api.patch(`/api/admin/requests/${id}`, body);
    if (res.data.generated_password) setFlash(`Client account created. Temporary password: ${res.data.generated_password}`);
    load(); onChange();
  }
  async function addNote() { if (!note.trim()) return; await api.post(`/api/admin/requests/${id}/notes`, { body: note }); setNote(""); load(); }
  async function sendMsg() { if (!msg.trim()) return; await api.post(`/api/admin/requests/${id}/messages`, { body: msg }); setMsg(""); load(); }
  async function createProposal() {
    if (!pTitle.trim()) return;
    await api.post(`/api/admin/proposals`, { request_id: id, title: pTitle, summary: pSummary, price: pPrice });
    setPTitle(""); setPPrice(""); setPSummary(""); setFlash("Proposal sent to client."); load();
  }

  return (
    <>
      <div className="drawer-scrim" onClick={onClose} />
      <div className="drawer">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <span className="eyebrow">{r.destination || "Request"}</span>
            <h3 style={{ marginTop: 8 }}>{r.full_name}</h3>
          </div>
          <button className="link-underline" style={{ background: "none", border: "none" }} onClick={onClose}>Close</button>
        </div>

        {flash && <div className="alert ok" style={{ marginTop: 18 }}>{flash}</div>}

        <dl className="kv">
          <dt>Email</dt><dd>{r.email}</dd>
          <dt>Phone</dt><dd>{r.phone || "—"}</dd>
          <dt>Dates</dt><dd>{r.date_from || "—"} → {r.date_to || "—"}</dd>
          <dt>Guests</dt><dd>{r.guests}</dd>
          <dt>Budget</dt><dd>{r.budget_range || "—"}</dd>
          <dt>Services</dt><dd>{r.services || "—"}</dd>
          <dt>Notes</dt><dd>{r.notes || "—"}</dd>
        </dl>

        <div className="section-label">Status</div>
        <div className="chip-grid">
          {STATUSES.map((s) => (
            <button key={s} className={`chip ${r.status === s ? "on" : ""}`} onClick={() => patch({ status: s })}>{s}</button>
          ))}
        </div>

        <div className="section-label">VIP Tier</div>
        <div className="chip-grid">
          {TIERS.map((t) => (
            <button key={t} className={`chip ${r.vip_tier === t ? "on" : ""}`} onClick={() => patch({ vip_tier: t })}>{t}</button>
          ))}
        </div>

        <div className="section-label">Assignment</div>
        <div style={{ display: "flex", gap: 10 }}>
          <input className="" style={{ flex: 1, background: "var(--black)", border: "1px solid var(--line)", color: "var(--ivory)", padding: "11px 14px" }}
            placeholder="Assign team member" defaultValue={r.assigned_to}
            onBlur={(e) => e.target.value !== r.assigned_to && patch({ assigned_to: e.target.value })} />
          <button className={`chip ${r.contacted ? "on" : ""}`} onClick={() => patch({ contacted: !r.contacted })}>
            {r.contacted ? "Contacted" : "Mark Contacted"}
          </button>
        </div>

        <div className="section-label">Internal Notes</div>
        {data.notes.map((n) => (
          <div key={n.id} className="note-item">
            <div className="meta">{n.author} · {new Date(n.created_at).toLocaleString()}</div>
            {n.body}
          </div>
        ))}
        <div className="chat-input">
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an internal note…" onKeyDown={(e) => e.key === "Enter" && addNote()} />
          <button className="btn btn-sm" onClick={addNote}>Add</button>
        </div>

        <div className="section-label">Client Conversation</div>
        {data.messages.map((m) => (
          <div key={m.id} className={`msg-item ${m.sender_role === "admin" ? "me" : ""}`}>
            <div className="meta">{m.sender_name || m.sender_role} · {new Date(m.created_at).toLocaleString()}</div>
            {m.body}
          </div>
        ))}
        <div className="chat-input">
          <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Message the client…" onKeyDown={(e) => e.key === "Enter" && sendMsg()} />
          <button className="btn btn-sm" onClick={sendMsg}>Send</button>
        </div>

        <div className="section-label">Proposals</div>
        {data.proposals.map((p) => (
          <div key={p.id} className="note-item">
            <div className="meta">{p.price} · <span className={`badge ${p.status === "Confirmed" ? "Confirmed" : ""}`}>{p.status}</span></div>
            <strong>{p.title}</strong>
            <div className="muted" style={{ fontSize: "0.85rem" }}>{p.summary}</div>
          </div>
        ))}
        <div className="field" style={{ marginTop: 12 }}>
          <input value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="Proposal title" style={{ borderBottom: "1px solid var(--line-strong)", background: "transparent", color: "var(--ivory)", padding: "10px 2px" }} />
        </div>
        <div className="field">
          <input value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="Price (e.g. €48,000)" style={{ borderBottom: "1px solid var(--line-strong)", background: "transparent", color: "var(--ivory)", padding: "10px 2px" }} />
        </div>
        <div className="field">
          <textarea value={pSummary} onChange={(e) => setPSummary(e.target.value)} placeholder="Summary" rows={2} style={{ borderBottom: "1px solid var(--line-strong)", background: "transparent", color: "var(--ivory)", padding: "10px 2px" }} />
        </div>
        <button className="btn btn-sm" onClick={createProposal} style={{ marginBottom: 40 }}>Send Proposal</button>
      </div>
    </>
  );
}

type Inv = { id: number; kind: string; title: string; destination: string; description: string; price: string; status: string };
function InventoryTab() {
  const [rows, setRows] = useState<Inv[]>([]);
  const load = () => api.get<Inv[]>("/api/admin/inventory").then((r) => setRows(r.data));
  useEffect(() => { load(); }, []);
  async function setStatus(id: number, status: string) { await api.patch(`/api/admin/inventory/${id}?status=${status}`); load(); }
  return (
    <table className="lux">
      <thead><tr><th>Title</th><th>Type</th><th>Destination</th><th>Price</th><th>Status</th><th></th></tr></thead>
      <tbody>
        {rows.map((i) => (
          <tr key={i.id}>
            <td data-label="Title">{i.title}<div className="muted" style={{ fontSize: "0.78rem" }}>{i.description}</div></td>
            <td data-label="Type">{i.kind}</td>
            <td data-label="Destination">{i.destination}</td>
            <td data-label="Price">{i.price}</td>
            <td data-label="Status"><span className={`badge ${i.status}`}>{i.status}</span></td>
            <td data-label="">
              <div style={{ display: "flex", gap: 6 }}>
                <button className="chip" style={{ padding: "6px 12px" }} onClick={() => setStatus(i.id, "Approved")}>Approve</button>
                <button className="chip" style={{ padding: "6px 12px" }} onClick={() => setStatus(i.id, "Rejected")}>Reject</button>
              </div>
            </td>
          </tr>
        ))}
        {rows.length === 0 && <tr><td colSpan={6} className="muted" style={{ textAlign: "center", padding: 40 }}>No inventory submitted.</td></tr>}
      </tbody>
    </table>
  );
}

type Email = { id: number; to_email: string; subject: string; template: string; delivered: boolean; created_at: string };
function EmailsTab() {
  const [rows, setRows] = useState<Email[]>([]);
  useEffect(() => { api.get<Email[]>("/api/admin/emails").then((r) => setRows(r.data)); }, []);
  return (
    <table className="lux">
      <thead><tr><th>To</th><th>Subject</th><th>Template</th><th>Sent</th></tr></thead>
      <tbody>
        {rows.map((e) => (
          <tr key={e.id}>
            <td data-label="To">{e.to_email}</td>
            <td data-label="Subject">{e.subject}</td>
            <td data-label="Template"><span className="badge">{e.template}</span></td>
            <td data-label="Sent">{new Date(e.created_at).toLocaleString()}</td>
          </tr>
        ))}
        {rows.length === 0 && <tr><td colSpan={4} className="muted" style={{ textAlign: "center", padding: 40 }}>No emails yet.</td></tr>}
      </tbody>
    </table>
  );
}
