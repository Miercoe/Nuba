import { useEffect, useState, useCallback } from "react";
import DashHeader from "../../components/DashHeader";
import { api } from "../../api";
import { DESTINATION_NAMES } from "../../data";

type Inv = { id: number; kind: string; title: string; destination: string; description: string; price: string; status: string };
type Lead = { id: number; title: string; destination: string; status: string; commission: string; created_at: string };

const KINDS = ["Villa", "Yacht", "Event", "Experience"];

export default function PartnerPortal() {
  const [inventory, setInventory] = useState<Inv[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [user, setUser] = useState<{ name: string; company: string } | null>(null);
  const [form, setForm] = useState({ kind: "Villa", title: "", destination: "", description: "", price: "" });
  const [flash, setFlash] = useState("");

  const load = useCallback(() => {
    api.get("/api/partner/overview").then((r) => { setInventory(r.data.inventory); setLeads(r.data.leads); setUser(r.data.user); });
  }, []);
  useEffect(() => { load(); }, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    await api.post("/api/partner/inventory", form);
    setForm({ kind: "Villa", title: "", destination: "", description: "", price: "" });
    setFlash("Inventory submitted for review.");
    load();
  }

  return (
    <div className="dash">
      <DashHeader label="Partner Portal" />
      <div className="dash-body" style={{ maxWidth: 1100, margin: "0 auto" }}>
        <span className="eyebrow">Partner</span>
        <h1 className="display-md" style={{ marginTop: 12, marginBottom: 6 }}>{user?.company || user?.name}</h1>
        <p className="muted" style={{ marginBottom: 40 }}>Submit inventory, receive qualified leads and track commissions.</p>

        <div className="dash-cards">
          <div className="dcard"><div className="num">{inventory.length}</div><div className="lbl">Listings</div></div>
          <div className="dcard"><div className="num">{inventory.filter((i) => i.status === "Approved").length}</div><div className="lbl">Approved</div></div>
          <div className="dcard"><div className="num">{leads.length}</div><div className="lbl">Leads</div></div>
          <div className="dcard"><div className="num">{leads.filter((l) => l.status === "Won").length}</div><div className="lbl">Won</div></div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 44 }}>
          <div>
            <div className="section-label" style={{ marginTop: 0 }}>Submit Inventory</div>
            {flash && <div className="alert ok">{flash}</div>}
            <form onSubmit={submit}>
              <div className="grid-2">
                <div className="field">
                  <label>Type</label>
                  <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                    {KINDS.map((k) => <option key={k}>{k}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Destination</label>
                  <select value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })}>
                    <option value="">Select</option>
                    {DESTINATION_NAMES.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="field"><label>Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Villa / yacht / event name" /></div>
                <div className="field"><label>Price</label><input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="€ / night or week" /></div>
              </div>
              <div className="field"><label>Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} /></div>
              <button className="btn">Submit for Review</button>
            </form>
          </div>

          <div>
            <div className="section-label" style={{ marginTop: 0 }}>Your Inventory</div>
            <table className="lux">
              <thead><tr><th>Title</th><th>Type</th><th>Destination</th><th>Price</th><th>Status</th></tr></thead>
              <tbody>
                {inventory.map((i) => (
                  <tr key={i.id}>
                    <td data-label="Title">{i.title}</td>
                    <td data-label="Type">{i.kind}</td>
                    <td data-label="Destination">{i.destination || "—"}</td>
                    <td data-label="Price">{i.price || "—"}</td>
                    <td data-label="Status"><span className={`badge ${i.status}`}>{i.status}</span></td>
                  </tr>
                ))}
                {inventory.length === 0 && <tr><td colSpan={5} className="muted" style={{ textAlign: "center", padding: 30 }}>No inventory yet.</td></tr>}
              </tbody>
            </table>
          </div>

          <div>
            <div className="section-label" style={{ marginTop: 0 }}>Leads & Commissions</div>
            <table className="lux">
              <thead><tr><th>Lead</th><th>Destination</th><th>Commission</th><th>Status</th></tr></thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id}>
                    <td data-label="Lead">{l.title}</td>
                    <td data-label="Destination">{l.destination || "—"}</td>
                    <td data-label="Commission">{l.commission || "—"}</td>
                    <td data-label="Status"><span className="badge">{l.status}</span></td>
                  </tr>
                ))}
                {leads.length === 0 && <tr><td colSpan={4} className="muted" style={{ textAlign: "center", padding: 30 }}>No leads yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
