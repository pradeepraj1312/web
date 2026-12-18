import { useCallback, useEffect, useMemo, useState } from "react";
import { apiUrl } from "./api";
import "./Food.css";

function Food({ onBack, onLogout, userEmail }) {
  const [foodsCatalog, setFoodsCatalog] = useState([]);
  const [foodName, setFoodName] = useState("");
  const [quantity, setQuantity] = useState("150");
  const [mealType, setMealType] = useState("Lunch");

  const [calorieResult, setCalorieResult] = useState(null);
  const [suitabilityResult, setSuitabilityResult] = useState(null);
  const [personalResult, setPersonalResult] = useState(null);
  const [dailyTarget, setDailyTarget] = useState(null);

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState("");
  const [photoResult, setPhotoResult] = useState("");

  const [showAddFood, setShowAddFood] = useState(false);
  const [customFood, setCustomFood] = useState({
    foodName: "",
    caloriesPer100g: "",
    proteinPer100g: "",
    carbohydratesPer100g: "",
    fatPer100g: "",
    healthNote: "",
  });

  const todayKey = new Date().toISOString().slice(0, 10);
  const logStorageKey = `mediassist_meal_log_${userEmail || "patient"}_${todayKey}`;

  const [mealLog, setMealLog] = useState(() => {
    try {
      const saved = localStorage.getItem(
        `mediassist_meal_log_${userEmail || "patient"}_${todayKey}`
      );
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [savingCustom, setSavingCustom] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => localStorage.getItem("mediassist_token");

  const persistMealLog = (nextLog) => {
    setMealLog(nextLog);
    try {
      localStorage.setItem(logStorageKey, JSON.stringify(nextLog));
    } catch {
      // Ignore storage quota issues
    }
  };

  const loadCatalogAndTarget = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const [foodsRes, dietRes] = await Promise.all([
        fetch(apiUrl("/api/food"), {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(apiUrl("/api/food/daily-diet"), {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (foodsRes.status === 401 || foodsRes.status === 403) {
        onLogout?.();
        return;
      }

      if (foodsRes.ok) {
        const list = await foodsRes.json();
        setFoodsCatalog(Array.isArray(list) ? list : []);
      }

      if (dietRes.ok) {
        const diet = await dietRes.json();
        setDailyTarget(diet);
      }
    } catch {
      // Ignore silent load errors
    }
  }, [onLogout]);

  useEffect(() => {
    loadCatalogAndTarget();
  }, [loadCatalogAndTarget]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  const matchingSuggestions = useMemo(() => {
    const q = foodName.trim().toLowerCase();
    if (!q) return foodsCatalog.slice(0, 10);
    return foodsCatalog
      .filter((f) => (f.foodName || "").toLowerCase().includes(q))
      .slice(0, 10);
  }, [foodsCatalog, foodName]);

  const readResponse = async (response) => {
    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  };

  const validateInputs = () => {
    setError("");
    setSuccess("");
    if (!foodName.trim()) {
      setError("Please enter or select a food name.");
      return false;
    }
    if (!quantity || Number(quantity) <= 0) {
      setError("Please enter a valid portion weight in grams.");
      return false;
    }
    return true;
  };

  const analyzeAllFoodMetrics = async () => {
    if (!validateInputs()) return;
    const token = getToken();
    setLoading(true);
    setCalorieResult(null);
    setSuitabilityResult(null);
    setPersonalResult(null);

    const payload = JSON.stringify({
      foodName: foodName.trim(),
      quantityInGrams: Number(quantity),
    });

    try {
      const calRes = await fetch(apiUrl("/api/food/calculate-calories"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: payload,
      });

      if (calRes.status === 401 || calRes.status === 403) {
        onLogout?.();
        return;
      }

      const calData = await readResponse(calRes);
      if (!calRes.ok) {
        throw new Error(
          typeof calData === "string"
            ? calData
            : calData?.message || "Food not found in catalog."
        );
      }
      setCalorieResult(calData);

      // Run suitability and personal calories in parallel (if profile exists)
      const [suitRes, persRes] = await Promise.all([
        fetch(apiUrl("/api/food/check-suitability"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: payload,
        }),
        fetch(apiUrl("/api/food/personal-calories"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: payload,
        }),
      ]);

      if (suitRes.ok) {
        setSuitabilityResult(await readResponse(suitRes));
      }
      if (persRes.ok) {
        setPersonalResult(await readResponse(persRes));
      }

      setSuccess(`Nutrition analysis ready for ${calData.foodName}.`);
    } catch (err) {
      setError(err.message || "Unable to analyze food.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToMealLog = () => {
    if (!calorieResult) return;

    const entry = {
      id: Date.now(),
      mealType,
      foodName: calorieResult.foodName,
      grams: calorieResult.quantityInGrams,
      calories: calorieResult.estimatedCalories || 0,
      protein: calorieResult.proteinGrams || 0,
      carbs: calorieResult.carbohydratesGrams || 0,
      fat: calorieResult.fatGrams || 0,
      loggedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    persistMealLog([entry, ...mealLog]);
    setSuccess(`Added ${entry.foodName} (${entry.grams}g) to ${mealType}.`);
  };

  const handleRemoveLogItem = (id) => {
    persistMealLog(mealLog.filter((item) => item.id !== id));
  };

  const handleAddCustomFood = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!customFood.foodName.trim() || !customFood.caloriesPer100g) {
      setError("Food name and calories per 100g are required.");
      return;
    }

    const token = getToken();
    setSavingCustom(true);

    try {
      const response = await fetch(apiUrl("/api/food"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          foodName: customFood.foodName.trim(),
          caloriesPer100g: Number(customFood.caloriesPer100g),
          proteinPer100g: customFood.proteinPer100g
            ? Number(customFood.proteinPer100g)
            : 0,
          carbohydratesPer100g: customFood.carbohydratesPer100g
            ? Number(customFood.carbohydratesPer100g)
            : 0,
          fatPer100g: customFood.fatPer100g ? Number(customFood.fatPer100g) : 0,
          healthNote: customFood.healthNote.trim(),
        }),
      });

      const data = await readResponse(response);
      if (!response.ok) {
        throw new Error(
          typeof data === "string" ? data : data?.message || "Failed to add food."
        );
      }

      setSuccess(`"${data.foodName}" added to the nutrition catalog.`);
      setFoodName(data.foodName);
      setShowAddFood(false);
      setCustomFood({
        foodName: "",
        caloriesPer100g: "",
        proteinPer100g: "",
        carbohydratesPer100g: "",
        fatPer100g: "",
        healthNote: "",
      });
      await loadCatalogAndTarget();
    } catch (err) {
      setError(err.message || "Could not add custom food.");
    } finally {
      setSavingCustom(false);
    }
  };

  const handlePhotoChange = (event) => {
    setError("");
    setSuccess("");
    const file = event.target.files[0];

    if (!file) {
      setPhotoFile(null);
      setPhotoPreviewUrl("");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setPhotoFile(null);
      setError("Please select a JPG, PNG, or WEBP image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setPhotoFile(null);
      setError("Food image must be less than 10 MB.");
      return;
    }

    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
    setPhotoResult("");
  };

  const analyzeFoodPhoto = async () => {
    setError("");
    setSuccess("");
    if (!photoFile) {
      setError("Please select a food image first.");
      return;
    }

    const token = getToken();
    setPhotoLoading(true);
    setPhotoResult("");

    try {
      const formData = new FormData();
      formData.append("file", photoFile);

      const response = await fetch(apiUrl("/api/food/analyze-photo"), {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (response.status === 401 || response.status === 403) {
        onLogout?.();
        return;
      }

      const data = await readResponse(response);
      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data?.message || "Food image analysis failed."
        );
      }

      setPhotoResult(
        typeof data === "string" ? data : JSON.stringify(data, null, 2)
      );
      setSuccess("Food image analyzed successfully.");
    } catch (err) {
      setError(err.message || "Unable to analyze food image.");
    } finally {
      setPhotoLoading(false);
    }
  };

  const dailyTotals = mealLog.reduce(
    (acc, item) => ({
      calories: acc.calories + (Number(item.calories) || 0),
      protein: acc.protein + (Number(item.protein) || 0),
      carbs: acc.carbs + (Number(item.carbs) || 0),
      fat: acc.fat + (Number(item.fat) || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const targetKcal = dailyTarget?.estimatedDailyCalories || 2000;
  const caloriePct = Math.min(
    100,
    Math.round((dailyTotals.calories / targetKcal) * 100)
  );

  const getSuitabilityBadgeClass = (value) => {
    const v = String(value || "").toUpperCase();
    if (v === "YES") return "suitable";
    if (v.includes("CONTROL")) return "caution";
    return "not-suitable";
  };

  return (
    <div className="food-page">
      <div className="food-container">
        <div className="food-header">
          <div>
            <span className="food-badge">NUTRITION &amp; CALORIE LAB</span>
            <h1 className="food-title">Food, Calories &amp; Daily Meal Log</h1>
            <p className="food-subtitle">
              Look up verified food nutrition, check BMI-based portion
              suitability, track today&apos;s meals, or scan a meal photo.
            </p>
          </div>
          <button
            type="button"
            className="food-back-btn"
            onClick={onBack}
          >
            ← Back to Overview
          </button>
        </div>

        {error && <div className="food-error">{error}</div>}
        {success && <div className="food-success">{success}</div>}

        {/* TOP SUMMARY: TODAY'S CALORIE BUDGET */}
        <div className="food-budget-banner">
          <div className="food-budget-top">
            <div>
              <span className="food-badge" style={{ marginBottom: "6px" }}>
                TODAY&apos;S INTAKE ({todayKey})
              </span>
              <h2>
                {Math.round(dailyTotals.calories)} / {Math.round(targetKcal)} kcal
              </h2>
              <p>
                {dailyTarget?.estimatedDailyCalories
                  ? `Personalized target based on your profile (BMI ${dailyTarget.bmi?.toFixed(1)})`
                  : "Using standard 2,000 kcal reference (complete Profile DOB & gender for personal BMR target)"}
              </p>
            </div>
            <div className="food-macro-pills">
              <div className="macro-pill">
                <span>Protein</span>
                <strong>{dailyTotals.protein.toFixed(1)}g</strong>
              </div>
              <div className="macro-pill">
                <span>Carbs</span>
                <strong>{dailyTotals.carbs.toFixed(1)}g</strong>
              </div>
              <div className="macro-pill">
                <span>Fat</span>
                <strong>{dailyTotals.fat.toFixed(1)}g</strong>
              </div>
            </div>
          </div>

          <div className="budget-progress-track">
            <div
              className="budget-progress-fill"
              style={{
                width: `${caloriePct}%`,
                background:
                  caloriePct > 100
                    ? "#dc2626"
                    : caloriePct > 85
                    ? "#f59e0b"
                    : "#0f766e",
              }}
            />
          </div>
        </div>

        <div className="food-main-grid">
          {/* LEFT: CALCULATOR & PHOTO */}
          <div>
            <div className="food-card">
              <div className="food-card-top-row">
                <div>
                  <h2>Food Nutrition Analyzer</h2>
                  <p className="food-card-description">
                    Search {foodsCatalog.length} catalog foods or add your own.
                  </p>
                </div>
                <button
                  type="button"
                  className="food-outline-sm"
                  onClick={() => setShowAddFood((v) => !v)}
                >
                  {showAddFood ? "Cancel" : "+ Custom Food"}
                </button>
              </div>

              {showAddFood && (
                <form className="custom-food-form" onSubmit={handleAddCustomFood}>
                  <input
                    type="text"
                    placeholder="Food Name (e.g. Masala Oats)"
                    value={customFood.foodName}
                    onChange={(e) =>
                      setCustomFood({ ...customFood, foodName: e.target.value })
                    }
                    required
                  />
                  <div className="custom-food-num-grid">
                    <input
                      type="number"
                      step="0.1"
                      placeholder="kcal / 100g *"
                      value={customFood.caloriesPer100g}
                      onChange={(e) =>
                        setCustomFood({
                          ...customFood,
                          caloriesPer100g: e.target.value,
                        })
                      }
                      required
                    />
                    <input
                      type="number"
                      step="0.1"
                      placeholder="Protein g"
                      value={customFood.proteinPer100g}
                      onChange={(e) =>
                        setCustomFood({
                          ...customFood,
                          proteinPer100g: e.target.value,
                        })
                      }
                    />
                    <input
                      type="number"
                      step="0.1"
                      placeholder="Carbs g"
                      value={customFood.carbohydratesPer100g}
                      onChange={(e) =>
                        setCustomFood({
                          ...customFood,
                          carbohydratesPer100g: e.target.value,
                        })
                      }
                    />
                    <input
                      type="number"
                      step="0.1"
                      placeholder="Fat g"
                      value={customFood.fatPer100g}
                      onChange={(e) =>
                        setCustomFood({
                          ...customFood,
                          fatPer100g: e.target.value,
                        })
                      }
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Health note (optional)"
                    value={customFood.healthNote}
                    onChange={(e) =>
                      setCustomFood({
                        ...customFood,
                        healthNote: e.target.value,
                      })
                    }
                  />
                  <button
                    type="submit"
                    className="food-primary-btn"
                    disabled={savingCustom}
                  >
                    {savingCustom ? "Saving..." : "Save Custom Food"}
                  </button>
                </form>
              )}

              <div className="food-input-grid">
                <div className="food-input-group">
                  <label htmlFor="food-name-input">Food Item</label>
                  <input
                    id="food-name-input"
                    type="text"
                    list="mediassist-food-options"
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    placeholder="e.g. Rice, Oats, Chicken Breast, Apple"
                  />
                  <datalist id="mediassist-food-options">
                    {foodsCatalog.map((item) => (
                      <option key={item.id} value={item.foodName} />
                    ))}
                  </datalist>
                </div>

                <div className="food-input-group">
                  <label htmlFor="food-qty-input">Portion Weight (grams)</label>
                  <input
                    id="food-qty-input"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 150"
                  />
                </div>
              </div>

              {/* Quick Food Chips */}
              {matchingSuggestions.length > 0 && (
                <div className="food-chips-row">
                  {matchingSuggestions.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`food-chip ${
                        foodName.toLowerCase() === f.foodName.toLowerCase()
                          ? "active"
                          : ""
                      }`}
                      onClick={() => setFoodName(f.foodName)}
                    >
                      {f.foodName} ({f.caloriesPer100g} kcal/100g)
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="food-primary-btn food-analyze-full-btn"
                onClick={analyzeAllFoodMetrics}
                disabled={loading}
              >
                {loading
                  ? "Calculating Nutrition..."
                  : "Calculate Calories & Suitability"}
              </button>
            </div>

            {/* STRUCTURED RESULTS */}
            {(calorieResult || suitabilityResult || personalResult) && (
              <div className="food-result-grid">
                {calorieResult && (
                  <div className="food-result-card">
                    <div className="result-header-inline">
                      <h3>{calorieResult.foodName}</h3>
                      <span className="portion-pill">
                        {calorieResult.quantityInGrams}g
                      </span>
                    </div>

                    <div className="calorie-value">
                      {calorieResult.estimatedCalories}
                      <span>kcal</span>
                    </div>

                    {(calorieResult.proteinGrams !== null ||
                      calorieResult.carbohydratesGrams !== null ||
                      calorieResult.fatGrams !== null) && (
                      <div className="macro-bars-box">
                        <div className="macro-bar-item">
                          <span>
                            Protein: <strong>{calorieResult.proteinGrams ?? 0}g</strong>
                          </span>
                          <div className="macro-track">
                            <div
                              className="macro-fill protein"
                              style={{
                                width: `${Math.min(
                                  100,
                                  ((calorieResult.proteinGrams || 0) / 50) * 100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                        <div className="macro-bar-item">
                          <span>
                            Carbs:{" "}
                            <strong>
                              {calorieResult.carbohydratesGrams ?? 0}g
                            </strong>
                          </span>
                          <div className="macro-track">
                            <div
                              className="macro-fill carbs"
                              style={{
                                width: `${Math.min(
                                  100,
                                  ((calorieResult.carbohydratesGrams || 0) /
                                    100) *
                                    100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                        <div className="macro-bar-item">
                          <span>
                            Fat: <strong>{calorieResult.fatGrams ?? 0}g</strong>
                          </span>
                          <div className="macro-track">
                            <div
                              className="macro-fill fat"
                              style={{
                                width: `${Math.min(
                                  100,
                                  ((calorieResult.fatGrams || 0) / 40) * 100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <p>{calorieResult.healthGuidance}</p>
                    {calorieResult.healthNote && (
                      <div className="food-health-note">
                        <strong>Nutrition Note:</strong>{" "}
                        {calorieResult.healthNote}
                      </div>
                    )}

                    <div className="add-log-row">
                      <select
                        value={mealType}
                        onChange={(e) => setMealType(e.target.value)}
                      >
                        <option value="Breakfast">Breakfast</option>
                        <option value="Lunch">Lunch</option>
                        <option value="Dinner">Dinner</option>
                        <option value="Snack">Snack</option>
                      </select>
                      <button
                        type="button"
                        className="food-log-btn"
                        onClick={handleAddToMealLog}
                      >
                        + Log Meal
                      </button>
                    </div>
                  </div>
                )}

                {suitabilityResult && (
                  <div className="food-result-card">
                    <h3>Portion Suitability</h3>
                    <div
                      className={`suitability-value ${getSuitabilityBadgeClass(
                        suitabilityResult.suitability
                      )}`}
                    >
                      {suitabilityResult.suitability}
                    </div>
                    <p>{suitabilityResult.guidance}</p>

                    {personalResult && (
                      <div className="personal-guidance-box">
                        <strong>
                          BMI Context ({personalResult.bmi?.toFixed(1)} ·{" "}
                          {personalResult.bmiCategory})
                        </strong>
                        <p>{personalResult.guidance}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* FOOD PHOTO AI */}
            <div className="food-card photo-card">
              <div className="section-heading-food">
                <div>
                  <span className="food-badge">AI VISION</span>
                  <h2>Analyze Food Photo</h2>
                  <p>
                    Upload a JPG, PNG, or WEBP photo of your plate for an
                    approximate AI nutritional estimate.
                  </p>
                </div>
                <div className="photo-icon">📷</div>
              </div>

              <div className="photo-upload-area">
                <input
                  id="food-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="food-file-input"
                  onChange={handlePhotoChange}
                />
                <label
                  htmlFor="food-photo"
                  className="food-photo-select-btn"
                >
                  Choose Food Image
                </label>

                {photoPreviewUrl && (
                  <div className="photo-preview-wrap">
                    <img
                      src={photoPreviewUrl}
                      alt="Selected meal preview"
                      className="photo-preview-img"
                    />
                    <div className="photo-selected">{photoFile?.name}</div>
                  </div>
                )}

                <button
                  type="button"
                  className="food-primary-btn photo-analyze-btn"
                  onClick={analyzeFoodPhoto}
                  disabled={!photoFile || photoLoading}
                >
                  {photoLoading ? "Analyzing Image..." : "Analyze Food Image"}
                </button>
              </div>

              {photoResult && (
                <div className="photo-result">
                  <h3>Meal Image Estimate</h3>
                  <div className="photo-result-text">{photoResult}</div>
                </div>
              )}

              <div className="food-safety-note">
                <strong>Important Note</strong>
                <p>
                  Image-based calorie estimates are approximate and cannot
                  measure hidden cooking oils or exact weights.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: TODAY'S MEAL LOG */}
          <aside className="food-card meal-log-panel">
            <div className="food-card-top-row">
              <div>
                <h2>Today&apos;s Meal Log</h2>
                <p className="food-card-description">
                  {mealLog.length} item(s) logged today
                </p>
              </div>
              {mealLog.length > 0 && (
                <button
                  type="button"
                  className="food-clear-btn"
                  onClick={() => persistMealLog([])}
                >
                  Clear Day
                </button>
              )}
            </div>

            {mealLog.length === 0 ? (
              <div className="meal-log-empty">
                <div style={{ fontSize: "34px", marginBottom: "8px" }}>🍽️</div>
                <h3>No meals logged yet</h3>
                <p>
                  Calculate any food item on the left and click{" "}
                  <strong>+ Log Meal</strong> to track today&apos;s calories and
                  macros.
                </p>
              </div>
            ) : (
              <div className="meal-log-list">
                {mealLog.map((item) => (
                  <div className="meal-log-item" key={item.id}>
                    <div>
                      <span className="meal-type-tag">{item.mealType}</span>
                      <strong>
                        {item.foodName} ({item.grams}g)
                      </strong>
                      <small>
                        {item.loggedAt} • P: {item.protein}g • C: {item.carbs}g
                        {" • "}F: {item.fat}g
                      </small>
                    </div>
                    <div className="meal-log-right">
                      <span className="meal-kcal">
                        {Math.round(item.calories)} kcal
                      </span>
                      <button
                        type="button"
                        className="meal-remove-btn"
                        onClick={() => handleRemoveLogItem(item.id)}
                        aria-label="Remove item"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Food;
