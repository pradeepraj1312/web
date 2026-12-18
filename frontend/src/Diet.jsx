import { useCallback, useEffect, useState } from "react";
import { apiUrl } from "./api";
import "./Diet.css";

function Diet({ onBack, onOpenProfile, onLogout }) {
  const [healthRecommendation, setHealthRecommendation] = useState(null);
  const [dailyDiet, setDailyDiet] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadGuidance = useCallback(async () => {
    const token = localStorage.getItem("mediassist_token");
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const [healthRes, dietRes] = await Promise.all([
        fetch(apiUrl("/api/patient/health-recommendation"), {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(apiUrl("/api/food/daily-diet"), {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (
        healthRes.status === 401 ||
        healthRes.status === 403 ||
        dietRes.status === 401 ||
        dietRes.status === 403
      ) {
        onLogout?.();
        return;
      }

      if (healthRes.ok) {
        setHealthRecommendation(await healthRes.json());
      } else {
        setHealthRecommendation(null);
        const msg = await healthRes.text();
        setError(msg || "Complete your health profile to unlock recommendations.");
      }

      if (dietRes.ok) {
        setDailyDiet(await dietRes.json());
      } else {
        setDailyDiet(null);
      }
    } catch {
      setError("Could not connect to the backend to load diet guidance.");
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    loadGuidance();
  }, [loadGuidance]);

  const bmiValue =
    dailyDiet?.bmi ?? healthRecommendation?.bmi ?? null;

  const bmiCategory =
    dailyDiet?.bmiCategory ?? healthRecommendation?.bmiCategory ?? "";

  // Map BMI (14..38) to 0..100% slider position
  const getBmiMarkerPercent = (val) => {
    if (val === null || val === undefined) return 0;
    const clamped = Math.max(14, Math.min(38, Number(val)));
    return Math.round(((clamped - 14) / (38 - 14)) * 100);
  };

  const dailyKcal = dailyDiet?.estimatedDailyCalories || null;
  const macroTargets = dailyKcal
    ? {
        proteinG: Math.round((dailyKcal * 0.25) / 4),
        carbsG: Math.round((dailyKcal * 0.45) / 4),
        fatG: Math.round((dailyKcal * 0.3) / 9),
      }
    : null;

  const getDailyChecklist = (cat) => {
    if (cat === "Underweight") {
      return [
        "Include nutrient-dense snacks (nuts, yogurt, smoothies) between main meals.",
        "Aim for a quality protein source at breakfast, lunch, and dinner.",
        "Incorporate healthy fats like olive oil, avocado, or nut butters.",
        "Pair balanced nutrition with light resistance exercise if cleared by your doctor.",
      ];
    }
    if (cat === "Overweight" || cat === "Obesity") {
      return [
        "Fill half your plate with non-starchy vegetables before adding grains or protein.",
        "Prioritize lean protein and high-fiber legumes to support fullness.",
        "Limit sugar-sweetened beverages and ultra-processed snack foods.",
        "Target 150 minutes/week of moderate physical activity as tolerated.",
      ];
    }
    return [
      "Maintain variety across colorful vegetables, whole grains, fruits, and lean proteins.",
      "Stay hydrated with 2–2.5 liters of water daily unless medically restricted.",
      "Keep consistent meal timing and mindful portion awareness.",
      "Continue regular aerobic and strength activities for long-term metabolic health.",
    ];
  };

  return (
    <div className="diet-page">
      <div className="diet-container">
        <div className="diet-header">
          <div>
            <span className="diet-badge">PERSONALIZED NUTRITION &amp; LIFESTYLE</span>
            <h1 className="diet-title">Diet &amp; Health Plan</h1>
            <p className="diet-subtitle">
              Clinical-style calorie estimates, macronutrient targets, and BMI
              guidance tailored to your saved patient profile.
            </p>
          </div>
          <div className="diet-header-actions no-print">
            <button
              type="button"
              className="diet-secondary-btn"
              onClick={loadGuidance}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh Plan"}
            </button>
            <button
              type="button"
              className="diet-secondary-btn"
              onClick={() => window.print()}
            >
              Print Plan
            </button>
            <button
              type="button"
              className="diet-back-btn"
              onClick={onBack}
            >
              ← Back to Overview
            </button>
          </div>
        </div>

        {error && (
          <div className="diet-incomplete-banner">
            <div>
              <strong>Profile details needed</strong>
              <p>{error}</p>
            </div>
            <button
              type="button"
              className="diet-primary-btn"
              style={{ marginTop: 0 }}
              onClick={onOpenProfile}
            >
              Update Health Profile →
            </button>
          </div>
        )}

        {loading ? (
          <div className="diet-result-card">
            <div className="diet-empty">
              <h3>Calculating personalized guidance...</h3>
            </div>
          </div>
        ) : (
          <>
            {/* TOP METRICS */}
            <div className="diet-kpi-grid">
              {/* BMI SPECTRUM CARD */}
              <div className="diet-result-card">
                <span className="diet-small-label">BODY MASS INDEX</span>
                <div className="diet-kpi-row">
                  <h2>
                    {bmiValue !== null ? bmiValue.toFixed(1) : "--"}
                  </h2>
                  {bmiCategory && (
                    <span className="diet-category-pill">{bmiCategory}</span>
                  )}
                </div>

                <div className="bmi-spectrum-wrap">
                  <div className="bmi-spectrum-bar">
                    <div className="bmi-seg under" title="Underweight (<18.5)" />
                    <div className="bmi-seg normal" title="Normal (18.5–24.9)" />
                    <div className="bmi-seg over" title="Overweight (25–29.9)" />
                    <div className="bmi-seg obese" title="Obesity (30+)" />
                    {bmiValue !== null && (
                      <div
                        className="bmi-marker"
                        style={{ left: `${getBmiMarkerPercent(bmiValue)}%` }}
                      />
                    )}
                  </div>
                  <div className="bmi-spectrum-labels">
                    <span>&lt;18.5</span>
                    <span>18.5–24.9</span>
                    <span>25–29.9</span>
                    <span>30+</span>
                  </div>
                </div>

                {healthRecommendation?.recommendation && (
                  <p className="diet-text" style={{ marginTop: "14px" }}>
                    {healthRecommendation.recommendation}
                  </p>
                )}
              </div>

              {/* DAILY CALORIES & MACROS CARD */}
              <div className="diet-result-card">
                <span className="diet-small-label">
                  MIFFLIN-ST JEOR ESTIMATE (LIGHTLY ACTIVE)
                </span>
                <div className="diet-kpi-row">
                  <h2>
                    {dailyKcal ? `${Math.round(dailyKcal)} kcal / day` : "--"}
                  </h2>
                  {dailyDiet?.age && (
                    <span className="diet-meta-pill">
                      {dailyDiet.age} yrs · {dailyDiet.gender}
                    </span>
                  )}
                </div>

                {macroTargets ? (
                  <div className="diet-macro-grid">
                    <div className="diet-macro-box protein">
                      <span>Protein (25%)</span>
                      <strong>{macroTargets.proteinG}g</strong>
                    </div>
                    <div className="diet-macro-box carbs">
                      <span>Carbs (45%)</span>
                      <strong>{macroTargets.carbsG}g</strong>
                    </div>
                    <div className="diet-macro-box fat">
                      <span>Healthy Fats (30%)</span>
                      <strong>{macroTargets.fatG}g</strong>
                    </div>
                  </div>
                ) : (
                  <p className="diet-text" style={{ marginTop: "10px" }}>
                    Add Date of Birth and Gender in your profile to compute your
                    daily energy &amp; macronutrient targets.
                  </p>
                )}

                {dailyDiet?.guidance && (
                  <p className="diet-text" style={{ marginTop: "14px" }}>
                    {dailyDiet.guidance}
                  </p>
                )}
              </div>
            </div>

            {/* ACTIONABLE HABITS CHECKLIST */}
            <div className="diet-result-card">
              <div className="diet-result-header">
                <div>
                  <span className="diet-small-label">ACTIONABLE HABITS</span>
                  <h2>Recommended Daily Focus</h2>
                </div>
              </div>
              <div className="diet-habits-grid">
                {getDailyChecklist(bmiCategory).map((tip, idx) => (
                  <div className="diet-habit-item" key={idx}>
                    <div className="diet-habit-check">✓</div>
                    <p>{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="diet-notice">
          <div className="diet-notice-icon">!</div>
          <div>
            <strong>Important Health Notice</strong>
            <p>
              Diet and calorie estimates displayed by MediAssist AI are for
              general educational wellness. Consult a registered dietitian or
              physician if you have diabetes, kidney disease, pregnancy, or
              specialized therapeutic nutrition requirements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Diet;
