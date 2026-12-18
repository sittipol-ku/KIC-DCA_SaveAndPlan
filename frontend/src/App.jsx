import { useEffect, useState } from "react";
import { api } from "./api.js";
import { validateForm, toPayload } from "./validate.js";
import { money } from "./format.js";
import Chart from "./Chart.jsx";

const EMPTY = { lump: "0", monthly: "5000", years: "10", rate: "7" };

export default function App() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null); // { inputs, results }
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcError, setCalcError] = useState("");

  const [planName, setPlanName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState("");
  const [openId, setOpenId] = useState(null);

  async function loadPlans() {
    setPlansLoading(true);
    setPlansError("");
    try {
      setPlans(await api("/plans"));
    } catch (e) {
      setPlansError(e.message);
    } finally {
      setPlansLoading(false);
    }
  }

  useEffect(() => {
    loadPlans();
  }, []);

  function change(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  }

  async function calculate(e) {
    e.preventDefault();
    const found = validateForm(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setCalcLoading(true);
    setCalcError("");
    try {
      setResult(await api("/calculate", { method: "POST", body: JSON.stringify(toPayload(form)) }));
      setOpenId(null);
    } catch (err) {
      setCalcError(err.message);
    } finally {
      setCalcLoading(false);
    }
  }

  async function save(e) {
    e.preventDefault();
    if (!planName.trim()) {
      setSaveError("Give your plan a name first.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      // Save the exact inputs that produced the result on screen.
      const saved = await api("/plans", {
        method: "POST",
        body: JSON.stringify({ ...result.inputs, name: planName }),
      });
      setPlanName("");
      setOpenId(saved.id);
      await loadPlans();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function openPlan(id) {
    setCalcError("");
    try {
      const plan = await api(`/plans/${id}`);
      setForm({
        lump: String(plan.inputs.lump_sum),
        monthly: String(plan.inputs.monthly_amount),
        years: String(plan.inputs.years),
        rate: String(plan.inputs.annual_return),
      });
      setErrors({});
      setResult({ inputs: plan.inputs, results: plan.results });
      setOpenId(id);
    } catch (err) {
      setCalcError(err.message);
    }
  }

  async function removePlan(plan) {
    if (!window.confirm(`Delete "${plan.name}"?`)) return;
    try {
      await api(`/plans/${plan.id}`, { method: "DELETE" });
      if (openId === plan.id) setOpenId(null);
      await loadPlans();
    } catch (err) {
      setPlansError(err.message);
    }
  }

  const r = result?.results;

  return (
    <div className="page">
      <header>
        <h1>DCA Planner</h1>
        <p className="muted">See what regular monthly investing could grow into, then save the plan.</p>
      </header>

      <div className="layout">
        <aside>
          <form onSubmit={calculate} noValidate className="panel">
            <h2>Your plan</h2>
            <Field label="Initial lump sum (optional)" unit="THB" error={errors.lump}>
              <input value={form.lump} onChange={(e) => change("lump", e.target.value)} inputMode="decimal" />
            </Field>
            <Field label="Monthly investment" unit="THB" error={errors.monthly}>
              <input value={form.monthly} onChange={(e) => change("monthly", e.target.value)} inputMode="decimal" />
            </Field>
            <Field label="Duration" unit="years" error={errors.years}>
              <input value={form.years} onChange={(e) => change("years", e.target.value)} inputMode="numeric" />
            </Field>
            <Field label="Expected annual return" unit="%" error={errors.rate}>
              <input value={form.rate} onChange={(e) => change("rate", e.target.value)} inputMode="decimal" />
            </Field>
            <button type="submit" className="primary" disabled={calcLoading}>
              {calcLoading ? "Calculating…" : "Calculate"}
            </button>
            {calcError && <p className="error" role="alert">{calcError}</p>}
          </form>

          <section className="panel">
            <h2>Saved plans</h2>
            {plansLoading && <p className="muted">Loading plans…</p>}
            {plansError && (
              <p className="error" role="alert">
                {plansError} <button className="link" onClick={loadPlans}>Try again</button>
              </p>
            )}
            {!plansLoading && !plansError && plans.length === 0 && (
              <p className="muted">No saved plans yet. Calculate a plan and save it.</p>
            )}
            <ul className="plans">
              {plans.map((p) => (
                <li key={p.id} className={p.id === openId ? "open" : ""}>
                  <button className="plan-main" onClick={() => openPlan(p.id)}>
                    <strong>{p.name}</strong>
                    <span className="muted">{p.years} years, grows to {money(p.total_value)}</span>
                  </button>
                  <button className="danger" onClick={() => removePlan(p)} aria-label={`Delete ${p.name}`}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </aside>

        <main>
          {!r && !calcLoading && (
            <div className="panel empty">
              <h2>Results</h2>
              <p className="muted">Fill in the form and press Calculate to see your projection.</p>
            </div>
          )}

          {r && (
            <>
              <section className="metrics">
                <Metric label="Total principal" value={money(r.total_principal)} />
                <Metric label="Compound profit" value={money(r.compound_profit)} />
                <Metric label="Total value" value={money(r.total_value)} strong />
              </section>

              <section className="panel">
                <h2>Growth by year</h2>
                <Chart yearly={r.yearly_breakdown} />
              </section>

              <section className="panel">
                <h2>Yearly breakdown</h2>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Year</th>
                        <th>Principal</th>
                        <th>Profit</th>
                        <th>Total value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.yearly_breakdown.map((row) => (
                        <tr key={row.year}>
                          <td>{row.year}</td>
                          <td>{money(row.principal)}</td>
                          <td>{money(row.profit)}</td>
                          <td>{money(row.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <form onSubmit={save} className="panel save">
                <h2>Save this plan</h2>
                <div className="save-row">
                  <input
                    value={planName}
                    onChange={(e) => {
                      setPlanName(e.target.value);
                      setSaveError("");
                    }}
                    placeholder="Plan name, e.g. Retire at 60"
                    maxLength={100}
                    aria-label="Plan name"
                  />
                  <button type="submit" className="primary" disabled={saving}>
                    {saving ? "Saving…" : "Save plan"}
                  </button>
                </div>
                {saveError && <p className="error" role="alert">{saveError}</p>}
              </form>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function Field({ label, unit, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      <span className={`input-wrap ${error ? "invalid" : ""}`}>
        {children}
        <em>{unit}</em>
      </span>
      {error && <span className="error">{error}</span>}
    </label>
  );
}

function Metric({ label, value, strong }) {
  return (
    <div className={`metric ${strong ? "strong" : ""}`}>
      <span className="muted">{label}</span>
      <b>{value}</b>
    </div>
  );
}
