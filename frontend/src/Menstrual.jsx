import { useEffect, useState } from "react";
import "./Menstrual.css";

function Menstrual({ onBack, onLogout }) {
  const [form, setForm] = useState({
    lastPeriodStartDate: "",
    cycleLength: "28",
    periodDuration: "5",
  });

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("mediassist_token");

  useEffect(() => {
    loadMenstrualData();
  }, []);

  const loadMenstrualData = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/patient/menstrual",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401 || response.status === 403) {
        onLogout();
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
            : result.message ||
              "Unable to load menstrual information."
        );
      }

      setData(result);

      setForm({
        lastPeriodStartDate:
          result.lastPeriodStartDate || "",
        cycleLength:
          result.cycleLength || "28",
        periodDuration:
          result.periodDuration || "5",
      });
    } catch (err) {
      setError(
        err.message ||
          "Unable to load menstrual information."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const saveMenstrualData = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.lastPeriodStartDate) {
      setError(
        "Please select the first day of your last period."
      );
      return;
    }

    if (
      Number(form.cycleLength) < 21 ||
      Number(form.cycleLength) > 45
    ) {
      setError(
        "Cycle length should be between 21 and 45 days."
      );
      return;
    }

    if (
      Number(form.periodDuration) < 1 ||
      Number(form.periodDuration) > 10
    ) {
      setError(
        "Period duration should be between 1 and 10 days."
      );
      return;
    }

    setSaving(true);

    try {
      const method = data ? "PUT" : "POST";

      const response = await fetch(
        "/api/patient/menstrual",
        {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            lastPeriodStartDate:
              form.lastPeriodStartDate,
            cycleLength:
              Number(form.cycleLength),
            periodDuration:
              Number(form.periodDuration),
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        onLogout();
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
            : result.message ||
              "Unable to save menstrual information."
        );
      }

      setData(result);

      setSuccess(
        data
          ? "Menstrual information updated successfully."
          : "Menstrual information saved successfully."
      );
    } catch (err) {
      setError(
        err.message ||
          "Unable to save menstrual information."
      );
    } finally {
      setSaving(false);
    }
  };

  const displayValue = (keys) => {
    if (!data || typeof data !== "object") {
      return "--";
    }

    for (const key of keys) {
      if (
        data[key] !== undefined &&
        data[key] !== null &&
        data[key] !== ""
      ) {
        return data[key];
      }
    }

    return "--";
  };

  return (
    <div className="menstrual-page">

      <div className="menstrual-container">

        {/* HEADER */}

        <div className="menstrual-header">

          <div>
            <span className="menstrual-badge">
              MENSTRUAL HEALTH
            </span>

            <h1 className="menstrual-title">
              Menstrual Cycle Tracking
            </h1>

            <p className="menstrual-subtitle">
              Record cycle information and view the
              expected next period information provided
              by the system.
            </p>
          </div>

          <button
            className="menstrual-back-btn"
            onClick={onBack}
          >
            ← Back to Dashboard
          </button>

        </div>

        {/* MESSAGES */}

        {error && (
          <div className="menstrual-error">
            {error}
          </div>
        )}

        {success && (
          <div className="menstrual-success">
            {success}
          </div>
        )}

        {/* MAIN CONTENT */}

        <div className="menstrual-grid">

          {/* FORM */}

          <div className="menstrual-card">

            <h2>
              Cycle Information
            </h2>

            <p className="menstrual-description">
              Enter your recent menstrual cycle
              information.
            </p>

            <form onSubmit={saveMenstrualData}>

              <div className="menstrual-field">

                <label>
                  First Day of Last Period
                </label>

                <input
                  type="date"
                  name="lastPeriodStartDate"
                  value={
                    form.lastPeriodStartDate
                  }
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="menstrual-field">

                <label>
                  Cycle Length
                </label>

                <input
                  type="number"
                  name="cycleLength"
                  min="21"
                  max="45"
                  value={form.cycleLength}
                  onChange={handleChange}
                  required
                />

                <small>
                  Enter the usual number of days
                  from the start of one period to
                  the start of the next.
                </small>

              </div>

              <div className="menstrual-field">

                <label>
                  Period Duration
                </label>

                <input
                  type="number"
                  name="periodDuration"
                  min="1"
                  max="10"
                  value={form.periodDuration}
                  onChange={handleChange}
                  required
                />

                <small>
                  Enter the usual number of days
                  your period lasts.
                </small>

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

          {/* RESULT */}

          <div className="menstrual-card">

            <h2>
              Cycle Summary
            </h2>

            {loading ? (
              <div className="menstrual-loading">
                Loading menstrual information...
              </div>
            ) : data ? (
              <div className="menstrual-summary">

                <div className="menstrual-summary-item">
                  <span>
                    Last Period
                  </span>

                  <strong>
                    {displayValue([
                      "lastPeriodStartDate",
                    ])}
                  </strong>
                </div>

                <div className="menstrual-summary-item">
                  <span>
                    Cycle Length
                  </span>

                  <strong>
                    {displayValue([
                      "cycleLength",
                    ])}{" "}
                    days
                  </strong>
                </div>

                <div className="menstrual-summary-item">
                  <span>
                    Period Duration
                  </span>

                  <strong>
                    {displayValue([
                      "periodDuration",
                    ])}{" "}
                    days
                  </strong>
                </div>

                <div className="menstrual-next-period">

                  <div className="menstrual-calendar-icon">
                    📅
                  </div>

                  <div>

                    <span>
                      Expected Next Period
                    </span>

                    <strong>
                      {displayValue([
                        "nextExpectedPeriod",
                        "nextPeriodDate",
                        "expectedNextPeriod",
                      ])}
                    </strong>

                  </div>

                </div>

                <div className="menstrual-reminder">

                  <strong>
                    Reminder
                  </strong>

                  <p>
                    {displayValue([
                      "reminderMessage",
                      "periodReminder",
                      "reminder",
                    ])}
                  </p>

                </div>

              </div>
            ) : (
              <div className="menstrual-empty">

                <div>
                  📅
                </div>

                <h3>
                  No cycle information saved
                </h3>

                <p>
                  Enter your cycle details using
                  the form to create your tracking
                  information.
                </p>

              </div>
            )}

          </div>

        </div>

        {/* INFORMATION NOTICE */}

        <div className="menstrual-notice">

          <div className="menstrual-notice-icon">
            !
          </div>

          <div>

            <strong>
              Important Information
            </strong>

            <p>
              Menstrual dates shown by the application
              are estimates based on the information
              entered. Cycle timing can vary from one
              person to another and from cycle to cycle.
              This feature is for tracking purposes and
              does not provide a medical diagnosis.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Menstrual;