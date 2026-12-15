import { useState } from "react";
import "./Diet.css";

function Diet({ onBack, onLogout }) {
  const [healthRecommendation, setHealthRecommendation] =
    useState(null);

  const [dailyDiet, setDailyDiet] = useState(null);

  const [healthLoading, setHealthLoading] =
    useState(false);

  const [dietLoading, setDietLoading] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("mediassist_token");

  const readResponse = async (response) => {
    const text = await response.text();

    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  };

  const loadHealthRecommendation = async () => {
    setError("");
    setSuccess("");
    setHealthLoading(true);

    try {
      const response = await fetch(
        "/api/patient/health-recommendation",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (
        response.status === 401 ||
        response.status === 403
      ) {
        onLogout();
        return;
      }

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message ||
              "Unable to load health recommendation."
        );
      }

      setHealthRecommendation(data);
      setSuccess(
        "Health recommendation loaded successfully."
      );
    } catch (error) {
      setError(
        error.message ||
          "Unable to load health recommendation."
      );
    } finally {
      setHealthLoading(false);
    }
  };

  const loadDailyDiet = async () => {
    setError("");
    setSuccess("");
    setDietLoading(true);

    try {
      const response = await fetch(
        "/api/food/daily-diet",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (
        response.status === 401 ||
        response.status === 403
      ) {
        onLogout();
        return;
      }

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message ||
              "Unable to load daily diet guidance."
        );
      }

      setDailyDiet(data);
      setSuccess(
        "Daily diet guidance loaded successfully."
      );
    } catch (error) {
      setError(
        error.message ||
          "Unable to load daily diet guidance."
      );
    } finally {
      setDietLoading(false);
    }
  };

  const renderValue = (value) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return null;
    }

    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      return (
        <p className="diet-text">
          {String(value)}
        </p>
      );
    }

    if (Array.isArray(value)) {
      return (
        <ul className="diet-list">
          {value.map((item, index) => (
            <li key={index}>
              {typeof item === "object"
                ? JSON.stringify(item)
                : String(item)}
            </li>
          ))}
        </ul>
      );
    }

    if (typeof value === "object") {
      return (
        <div className="diet-object">
          {Object.entries(value).map(
            ([key, item]) => (
              <div
                className="diet-object-row"
                key={key}
              >
                <span>
                  {key
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (letter) =>
                      letter.toUpperCase()
                    )}
                </span>

                <div>
                  {renderValue(item)}
                </div>
              </div>
            )
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="diet-page">

      <div className="diet-container">

        {/* HEADER */}

        <div className="diet-header">

          <div>
            <span className="diet-badge">
              HEALTH & NUTRITION
            </span>

            <h1 className="diet-title">
              Diet & Health Guidance
            </h1>

            <p className="diet-subtitle">
              Review health-oriented information based
              on your saved profile and available
              nutrition data.
            </p>
          </div>

          <button
            className="diet-back-btn"
            onClick={onBack}
          >
            ← Back to Dashboard
          </button>

        </div>

        {/* MESSAGES */}

        {error && (
          <div className="diet-error">
            {error}
          </div>
        )}

        {success && (
          <div className="diet-success">
            {success}
          </div>
        )}

        {/* ACTION CARDS */}

        <div className="diet-action-grid">

          <div className="diet-action-card">

            <div className="diet-action-icon">
              ❤️
            </div>

            <h2>
              Health Recommendations
            </h2>

            <p>
              Get available health-oriented
              recommendations based on your saved
              patient profile.
            </p>

            <button
              className="diet-primary-btn"
              onClick={loadHealthRecommendation}
              disabled={healthLoading}
            >
              {healthLoading
                ? "Loading..."
                : "Get Health Recommendations"}
            </button>

          </div>

          <div className="diet-action-card">

            <div className="diet-action-icon">
              🥗
            </div>

            <h2>
              Daily Diet Guidance
            </h2>

            <p>
              Request the available diet guidance
              generated from your profile and
              nutrition information.
            </p>

            <button
              className="diet-primary-btn"
              onClick={loadDailyDiet}
              disabled={dietLoading}
            >
              {dietLoading
                ? "Loading..."
                : "Get Daily Diet Guidance"}
            </button>

          </div>

        </div>

        {/* HEALTH RECOMMENDATION RESULT */}

        <div className="diet-result-card">

          <div className="diet-result-header">

            <div>
              <span className="diet-small-label">
                PROFILE BASED
              </span>

              <h2>
                Health Recommendations
              </h2>
            </div>

          </div>

          {!healthRecommendation ? (
            <div className="diet-empty">

              <div className="diet-empty-icon">
                ❤️
              </div>

              <h3>
                No recommendation loaded
              </h3>

              <p>
                Click "Get Health Recommendations"
                to load the available information.
              </p>

            </div>
          ) : (
            <div className="diet-result-content">
              {renderValue(healthRecommendation)}
            </div>
          )}

        </div>

        {/* DAILY DIET RESULT */}

        <div className="diet-result-card">

          <div className="diet-result-header">

            <div>
              <span className="diet-small-label">
                NUTRITION
              </span>

              <h2>
                Daily Diet Guidance
              </h2>
            </div>

          </div>

          {!dailyDiet ? (
            <div className="diet-empty">

              <div className="diet-empty-icon">
                🥗
              </div>

              <h3>
                No diet guidance loaded
              </h3>

              <p>
                Click "Get Daily Diet Guidance"
                to load the available information.
              </p>

            </div>
          ) : (
            <div className="diet-result-content">
              {renderValue(dailyDiet)}
            </div>
          )}

        </div>

        {/* SAFETY NOTICE */}

        <div className="diet-notice">

          <div className="diet-notice-icon">
            !
          </div>

          <div>

            <strong>
              Important Health Notice
            </strong>

            <p>
              Diet and health information displayed by
              MediAssist AI is intended for general
              educational guidance. It does not provide
              a diagnosis or replace individualized advice
              from a qualified healthcare professional.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Diet;