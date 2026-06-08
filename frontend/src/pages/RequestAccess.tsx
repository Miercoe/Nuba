import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { api } from "../api";
import { BUDGET_RANGES, DESTINATION_NAMES, SERVICE_OPTIONS } from "../data";

const STEPS = ["Identity", "The Journey", "Your Request"];

export default function RequestAccess() {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<null | { waitlisted: boolean }>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    destination: "",
    date_from: "",
    date_to: "",
    guests: 2,
    budget_range: "",
    notes: "",
  });
  const [services, setServices] = useState<string[]>([]);

  const set = (k: string, v: string | number) => setForm((f) => ({ ...f, [k]: v }));
  const toggleService = (s: string) =>
    setServices((arr) => (arr.includes(s) ? arr.filter((x) => x !== s) : [...arr, s]));

  const step0Valid = form.full_name.trim() && /\S+@\S+\.\S+/.test(form.email);

  async function submit() {
    setSubmitting(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("full_name", form.full_name);
      fd.append("email", form.email);
      fd.append("phone", form.phone);
      fd.append("destination", form.destination);
      fd.append("date_from", form.date_from);
      fd.append("date_to", form.date_to);
      fd.append("guests", String(form.guests));
      fd.append("budget_range", form.budget_range);
      fd.append("services", services.join(", "));
      fd.append("notes", form.notes);
      const file = fileRef.current?.files?.[0];
      if (file) fd.append("attachment", file);
      const r = await api.post("/api/requests", fd);
      setDone({ waitlisted: !!r.data.waitlisted });
      window.scrollTo(0, 0);
    } catch {
      setError("Something went wrong. Please try again, or contact your concierge.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <Layout solidNav>
        <div className="confirm">
          <div>
            <div className="ring" />
            <span className="eyebrow">{done.waitlisted ? "Waiting List" : "Application Received"}</span>
            <h1 className="display-lg" style={{ margin: "22px auto", maxWidth: "16ch" }}>
              Your application is under review.
            </h1>
            <p className="lede" style={{ margin: "0 auto", textAlign: "center" }}>
              {done.waitlisted
                ? "Access is currently limited and you have been placed on our waiting list. Our concierge will reach out privately as access opens."
                : "Thank you. Our concierge is reviewing your request with discretion. You will hear from us privately by email once a decision has been made."}
            </p>
            <div style={{ marginTop: 40 }}>
              <Link to="/" className="btn btn-outline">Return Home</Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout solidNav>
      <section className="section" style={{ paddingTop: "clamp(120px, 15vw, 200px)" }}>
        <div className="container" style={{ maxWidth: 760 }}>
          <span className="eyebrow">Request Access</span>
          <h1 className="display-md" style={{ margin: "18px 0 14px" }}>Apply to the network.</h1>
          <p className="muted" style={{ marginBottom: 44, maxWidth: "52ch" }}>
            Access is by invitation. Share a few details and our concierge will be in touch personally. All
            requests are handled in complete confidence.
          </p>

          <div className="steps">
            {STEPS.map((s, i) => (
              <div key={s} className={`step-dot ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}>
                {String(i + 1).padStart(2, "0")} · {s}
              </div>
            ))}
          </div>

          {error && <div className="alert err">{error}</div>}

          {step === 0 && (
            <div>
              <div className="field">
                <label>Full Name</label>
                <input value={form.full_name} onChange={(e) => set("full_name", e.target.value)} placeholder="Your name" />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@email.com" />
                </div>
                <div className="field">
                  <label>Phone Number</label>
                  <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+00 000 000 000" />
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
                <button className="btn" disabled={!step0Valid} onClick={() => setStep(1)}>Continue</button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <div className="grid-2">
                <div className="field">
                  <label>Destination</label>
                  <select value={form.destination} onChange={(e) => set("destination", e.target.value)}>
                    <option value="">Select a destination</option>
                    {DESTINATION_NAMES.map((d) => <option key={d} value={d}>{d}</option>)}
                    <option value="Other">Elsewhere</option>
                  </select>
                </div>
                <div className="field">
                  <label>Number of Guests</label>
                  <input type="number" min={1} value={form.guests} onChange={(e) => set("guests", Number(e.target.value))} />
                </div>
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>Arrival</label>
                  <input type="date" value={form.date_from} onChange={(e) => set("date_from", e.target.value)} />
                </div>
                <div className="field">
                  <label>Departure</label>
                  <input type="date" value={form.date_to} onChange={(e) => set("date_to", e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label>Budget Range</label>
                <select value={form.budget_range} onChange={(e) => set("budget_range", e.target.value)}>
                  <option value="">Select a range</option>
                  {BUDGET_RANGES.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
                <button className="btn btn-outline" onClick={() => setStep(0)}>Back</button>
                <button className="btn" onClick={() => setStep(2)}>Continue</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="field">
                <label>Services Requested</label>
                <div className="chip-grid" style={{ marginTop: 6 }}>
                  {SERVICE_OPTIONS.map((s) => (
                    <button type="button" key={s} className={`chip ${services.includes(s) ? "on" : ""}`} onClick={() => toggleService(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>Additional Notes</label>
                <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Tell us what you have in mind…" rows={4} />
              </div>
              <div className="field">
                <label>Itinerary or Special Request (optional)</label>
                <div className="file-drop" onClick={() => fileRef.current?.click()}>
                  {fileName || "Upload a document — PDF, image or itinerary"}
                </div>
                <input ref={fileRef} type="file" hidden onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
                <button className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
                <button className="btn" disabled={submitting} onClick={submit}>
                  {submitting ? "Submitting…" : "Submit Application"}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
