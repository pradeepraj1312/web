import { useCallback, useEffect, useMemo, useState } from "react";
import { apiUrl } from "./api";
import ConfirmModal from "./components/ConfirmModal";
import "./Menstrual.css";

function Menstrual({ onBack, onLogout, onCycleUpdated, userEmail }) {
  const [form, setForm] = useState({
    lastPeriodStartDate: "",
    cycleLength: "28",
    periodDuration: "5",
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Symptom & flow journal stored per user in localStorage
  const symptomStorageKey = `mediassist_cycle_logs_${userEmail || "patient"}`;
  const [symptomLogs, setSymptomLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(
        `mediassist_cycle_logs_${userEmail || "patient"}`
      );
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [symptomForm, setSymptomForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    flow: "Moderate",
    symptoms: [],
    note: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => localStorage.getItem("mediassist_token");

  const loadMenstrualData = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    setError("");

    try {
      const response = await fetch(apiUrl("/api/patient/menstrual"), {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401 || response.status === 403) {
        onLogout?.();
        return;
      }

      if (response.status === 404) {
        setData(null);
        return;
      }

      const text = await response.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch {
        result = text;
      }

      if (!response.ok) {
        throw new Error(
          typeof result === "string"
            ? result
            : result?.message || "Unable to load menstrual information."
        );
      }

      setData(result);
      setForm({
        lastPeriodStartDate: result.lastPeriodStartDate || "",
        cycleLength: String(result.cycleLength || "28"),
        periodDuration: String(result.periodDuration || "5"),
      });
    } catch (err) {
      setError(err.message || "Unable to load menstrual information.");
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    loadMenstrualData();
  }, [loadMenstrualData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  };

  const saveMenstrualData = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.lastPeriodStartDate) {
      setError("Please select the first day of your last period.");
      return;
    }

    const cycleLen = Number(form.cycleLength);
    const periodDur = Number(form.periodDuration);

    if (cycleLen < 21 || cycleLen > 45) {
      setError("Cycle length should be between 21 and 45 days.");
      return;
    }

    if (periodDur < 1 || periodDur > 10) {
      setError("Period duration should be between 1 and 10 days.");
      return;
    }

    const token = getToken();
    setSaving(true);

    try {
      const method = data ? "PUT" : "POST";
      const response = await fetch(apiUrl("/api/patient/menstrual"), {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          lastPeriodStartDate: form.lastPeriodStartDate,
          cycleLength: cycleLen,
          periodDuration: periodDur,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        onLogout?.();
        return;
      }

      const text = await response.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch {
        result = text;
      }

      if (!response.ok) {
        throw new Error(
          typeof result === "string"
            ? result
            : result?.message || "Unable to save menstrual information."
        );
      }

      setData(result);
      onCycleUpdated?.();
      setSuccess(
        data
          ? "Menstrual cycle information updated."
          : "Menstrual cycle information saved."
      );
    } catch (err) {
      setError(err.message || "Unable to save menstrual information.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCycle = async () => {
    const token = getToken();
    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(apiUrl("/api/patient/menstrual"), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Unable to reset cycle data.");
      }

      setData(null);
      setForm({
        lastPeriodStartDate: "",
        cycleLength: "28",
        periodDuration: "5",
      });
      onCycleUpdated?.();
      setConfirmDeleteOpen(false);
      setSuccess("Cycle tracking data cleared.");
    } catch (err) {
      setError(err.message || "Unable to reset cycle data.");
    } finally {
      setDeleting(false);
    }
  };

  /* =========================================================
     CYCLE PHASE & CALENDAR COMPUTATION
  ========================================================= */

  const toDateOnly = (iso) => {
    if (!iso) return null;
    const [y, m, d] = iso.split("-").map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  };

  const toIsoDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const cyclePhaseInfo = useMemo(() => {
    if (!data?.lastPeriodStartDate) return null;
    const start = toDateOnly(data.lastPeriodStartDate);
    if (!start) return null;

    const today = new Date();
    const todayClean = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );
    const diffDays = Math.floor(
      (todayClean.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );
    const cycleLen = Number(data.cycleLength) || 28;
    const periodDur = Number(data.periodDuration) || 5;
    const currentDay = diffDays >= 0 ? (diffDays % cycleLen) + 1 : null;
    const ovulationDay = Math.max(periodDur + 2, cycleLen - 14);

    if (currentDay === null) return null;

    let phase = "Follicular Phase";
    let tip =
      "Energy typically builds during this phase. Support focus with balanced protein, complex carbs, and steady hydration.";

    if (currentDay <= periodDur) {
      phase = "Menstrual Phase";
      tip =
        "Prioritize iron-rich foods (spinach, lentils), vitamin C for absorption, gentle movement, and rest.";
    } else if (currentDay >= ovulationDay - 2 && currentDay <= ovulationDay + 2) {
      phase = "Ovulatory Window";
      tip =
        "Mid-cycle fertile window estimate. Stay hydrated and maintain balanced omega-3 and fiber intake.";
    } else if (currentDay > ovulationDay + 2) {
      phase = "Luteal Phase";
      tip =
        "Progesterone rises after ovulation; magnesium-rich foods (nuts, leafy greens) and steady sleep help comfort.";
    }

    return { currentDay, cycleLen, phase, tip, ovulationDay };
  }, [data]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const periodSet = new Set();
    const nextPeriodSet = new Set();
    const fertileSet = new Set();

    if (data?.lastPeriodStartDate) {
      const start = toDateOnly(data.lastPeriodStartDate);
      const cycleLen = Number(data.cycleLength) || 28;
      const periodDur = Number(data.periodDuration) || 5;

      if (start) {
        // Project across a few cycles forward
        for (let cycleIdx = 0; cycleIdx < 4; cycleIdx += 1) {
          const cycleStart = new Date(start);
          cycleStart.setDate(start.getDate() + cycleIdx * cycleLen);

          for (let i = 0; i < periodDur; i += 1) {
            const d = new Date(cycleStart);
            d.setDate(cycleStart.getDate() + i);
            if (cycleIdx === 0) {
              periodSet.add(toIsoDate(d));
            } else {
              nextPeriodSet.add(toIsoDate(d));
            }
          }

          const ovulationOffset = Math.max(periodDur + 2, cycleLen - 14);
          for (let f = ovulationOffset - 3; f <= ovulationOffset + 1; f += 1) {
            const fd = new Date(cycleStart);
            fd.setDate(cycleStart.getDate() + f);
            fertileSet.add(toIsoDate(fd));
          }
        }
      }
    }

    const cells = [];
    for (let i = 0; i < firstDay; i += 1) {
      cells.push(null);
    }
    const todayIso = toIsoDate(new Date());

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(year, month, day);
      const iso = toIsoDate(dateObj);
      let status = "";
      if (periodSet.has(iso)) status = "period";
      else if (nextPeriodSet.has(iso)) status = "expected";
      else if (fertileSet.has(iso)) status = "fertile";

      cells.push({
        day,
        iso,
        status,
        isToday: iso === todayIso,
      });
    }

    return cells;
  }, [calendarMonth, data]);

  const toggleSymptomTag = (tag) => {
    setSymptomForm((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(tag)
        ? prev.symptoms.filter((s) => s !== tag)
        : [...prev.symptoms, tag],
    }));
  };

  const handleSaveSymptomLog = (event) => {
    event.preventDefault();
    const entry = {
      id: Date.now(),
      ...symptomForm,
    };
    const updated = [entry, ...symptomLogs].slice(0, 20);
    setSymptomLogs(updated);
    try {
      localStorage.setItem(symptomStorageKey, JSON.stringify(updated));
    } catch {
      // Ignore storage limits
    }
    setSymptomForm((prev) => ({ ...prev, symptoms: [], note: "" }));
    setSuccess("Daily symptom check-in saved.");
  };

  const symptomOptions = [
    "Cramps",
    "Fatigue",
    "Headache",
    "Bloating",
    "Mood Shifts",
    "Tender Breasts",
  ];

  return (
    <div className="menstrual-page">
      <div className="menstrual-container">
        <div className="menstrual-header">
          <div>
            <span className="menstrual-badge">REPRODUCTIVE &amp; CYCLE HEALTH</span>
            <h1 className="menstrual-title">Menstrual Cycle Tracker</h1>
            <p className="menstrual-subtitle">
              Track cycle dates, visualize predicted phases and fertile windows
              on your calendar, and log daily symptoms.
            </p>
          </div>
          <button
            type="button"
            className="menstrual-back-btn"
            onClick={onBack}
          >
            ← Back to Overview
          </button>
        </div>

        {error && <div className="menstrual-error">{error}</div>}
        {success && <div className="menstrual-success">{success}</div>}

        <div className="menstrual-grid">
          {/* LEFT: CYCLE FORM + SYMPTOM CHECK-IN */}
          <div className="menstrual-col">
            <div className="menstrual-card">
              <div className="menstrual-card-top">
                <h2>Cycle Settings</h2>
                {data && (
                  <button
                    type="button"
                    className="menstrual-reset-btn"
                    onClick={() => setConfirmDeleteOpen(true)}
                  >
                    Reset Data
                  </button>
                )}
              </div>
              <p className="menstrual-description">
                Enter your latest period start date and typical cycle length.
              </p>

              <form onSubmit={saveMenstrualData}>
                <div className="menstrual-field">
                  <label htmlFor="last-period-date">
                    First Day of Last Period
                  </label>
                  <input
                    id="last-period-date"
                    type="date"
                    name="lastPeriodStartDate"
                    value={form.lastPeriodStartDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="menstrual-two-inputs">
                  <div className="menstrual-field">
                    <label htmlFor="cycle-len">Cycle Length (days)</label>
                    <input
                      id="cycle-len"
                      type="number"
                      name="cycleLength"
                      min="21"
                      max="45"
                      value={form.cycleLength}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="menstrual-field">
                    <label htmlFor="period-dur">Period Duration (days)</label>
                    <input
                      id="period-dur"
                      type="number"
                      name="periodDuration"
                      min="1"
                      max="10"
                      value={form.periodDuration}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="menstrual-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : data
                    ? "Update Cycle Information"
                    : "Save Cycle Information"}
                </button>
              </form>
            </div>

            {/* DAILY SYMPTOM CHECK-IN */}
            <div className="menstrual-card">
              <h2>Daily Symptom &amp; Flow Log</h2>
              <p className="menstrual-description">
                Keep personal notes on flow and daily comfort for doctor visits.
              </p>

              <form onSubmit={handleSaveSymptomLog}>
                <div className="menstrual-two-inputs">
                  <div className="menstrual-field">
                    <label>Date</label>
                    <input
                      type="date"
                      value={symptomForm.date}
                      onChange={(e) =>
                        setSymptomForm({ ...symptomForm, date: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="menstrual-field">
                    <label>Flow Level</label>
                    <select
                      value={symptomForm.flow}
                      onChange={(e) =>
                        setSymptomForm({ ...symptomForm, flow: e.target.value })
                      }
                    >
                      <option value="None">None</option>
                      <option value="Spotting">Spotting</option>
                      <option value="Light">Light</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Heavy">Heavy</option>
                    </select>
                  </div>
                </div>

                <div className="symptom-chips-wrap">
                  {symptomOptions.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`symptom-chip ${
                        symptomForm.symptoms.includes(tag) ? "active" : ""
                      }`}
                      onClick={() => toggleSymptomTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                <div className="menstrual-field" style={{ marginTop: "12px" }}>
                  <input
                    type="text"
                    placeholder="Optional notes (sleep, pain score, etc.)"
                    value={symptomForm.note}
                    onChange={(e) =>
                      setSymptomForm({ ...symptomForm, note: e.target.value })
                    }
                  />
                </div>

                <button type="submit" className="menstrual-outline-btn">
                  + Log Check-In
                </button>
              </form>

              {symptomLogs.length > 0 && (
                <div className="symptom-history">
                  <h4>Recent Check-Ins</h4>
                  {symptomLogs.slice(0, 4).map((entry) => (
                    <div className="symptom-log-row" key={entry.id}>
                      <div>
                        <strong>{entry.date}</strong> · Flow: {entry.flow}
                        {entry.symptoms.length > 0 && (
                          <span> ({entry.symptoms.join(", ")})</span>
                        )}
                      </div>
                      {entry.note && <small>{entry.note}</small>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: CYCLE SUMMARY + INTERACTIVE CALENDAR */}
          <div className="menstrual-col">
            <div className="menstrual-card">
              <h2>Cycle Insights &amp; Prediction</h2>

              {loading ? (
                <div className="menstrual-loading">
                  Loading cycle tracking data...
                </div>
              ) : data ? (
                <div className="menstrual-summary">
                  <div className="menstrual-next-period">
                    <div className="menstrual-calendar-icon">📅</div>
                    <div>
                      <span>Expected Next Period</span>
                      <strong>
                        {data.nextExpectedPeriod || "--"}
                      </strong>
                      <small>{data.reminderMessage}</small>
                    </div>
                  </div>

                  {cyclePhaseInfo && (
                    <div className="menstrual-phase-box">
                      <div className="phase-header">
                        <span className="phase-pill">
                          Day {cyclePhaseInfo.currentDay} of{" "}
                          {cyclePhaseInfo.cycleLen}
                        </span>
                        <strong>{cyclePhaseInfo.phase}</strong>
                      </div>
                      <p>{cyclePhaseInfo.tip}</p>
                    </div>
                  )}

                  <div className="menstrual-stats-strip">
                    <div className="menstrual-stat-pill">
                      <span>Last Start</span>
                      <strong>{data.lastPeriodStartDate}</strong>
                    </div>
                    <div className="menstrual-stat-pill">
                      <span>Cycle Length</span>
                      <strong>{data.cycleLength} days</strong>
                    </div>
                    <div className="menstrual-stat-pill">
                      <span>Period Length</span>
                      <strong>{data.periodDuration} days</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="menstrual-empty">
                  <div style={{ fontSize: "38px", marginBottom: "8px" }}>📅</div>
                  <h3>No cycle data saved yet</h3>
                  <p>
                    Enter your last period start date on the left to generate
                    calendar predictions and phase guidance.
                  </p>
                </div>
              )}
            </div>

            {/* INTERACTIVE MONTHLY CALENDAR */}
            <div className="menstrual-card">
              <div className="cal-header">
                <h3>
                  {calendarMonth.toLocaleString("default", {
                    month: "long",
                    year: "numeric",
                  })}
                </h3>
                <div className="cal-nav">
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth() - 1,
                          1
                        )
                      )
                    }
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth() + 1,
                          1
                        )
                      )
                    }
                  >
                    ›
                  </button>
                </div>
              </div>

              <div className="cal-weekdays">
                <span>Sun</span>
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
              </div>

              <div className="cal-grid">
                {calendarDays.map((cell, idx) =>
                  cell === null ? (
                    <div key={`empty-${idx}`} className="cal-cell empty" />
                  ) : (
                    <div
                      key={cell.iso}
                      className={`cal-cell ${cell.status} ${
                        cell.isToday ? "today" : ""
                      }`}
                    >
                      {cell.day}
                    </div>
                  )
                )}
              </div>

              <div className="cal-legend">
                <span>
                  <i className="dot period" /> Recorded Period
                </span>
                <span>
                  <i className="dot expected" /> Predicted Period
                </span>
                <span>
                  <i className="dot fertile" /> Est. Fertile Window
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="menstrual-notice">
          <div className="menstrual-notice-icon">!</div>
          <div>
            <strong>Important Information</strong>
            <p>
              Predicted period dates and fertile windows are calendar-based
              estimates and should not be used for contraception or medical
              diagnosis. Consult a gynecologist for irregular cycles or severe
              symptoms.
            </p>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Reset Cycle Tracking"
        message="This will remove your saved cycle dates from the server. Your local symptom notes will remain unless cleared."
        confirmLabel="Reset Cycle Data"
        loading={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDeleteCycle}
      />
    </div>
  );
}

export default Menstrual;
