import { useState } from "react";
import "./Food.css";

function Food({ onBack, onLogout }) {
  const [foodName, setFoodName] = useState("");
  const [quantity, setQuantity] = useState("");

  const [calorieResult, setCalorieResult] = useState(null);
  const [suitabilityResult, setSuitabilityResult] = useState(null);
  const [personalResult, setPersonalResult] = useState(null);
  const [dietResult, setDietResult] = useState(null);
  const [photoResult, setPhotoResult] = useState("");

  const [photoFile, setPhotoFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("mediassist_token");

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const readResponse = async (response) => {
    const text = await response.text();

    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  };

  const getMessage = (data) => {
    if (!data) {
      return "";
    }

    if (typeof data === "string") {
      return data;
    }

    return (
      data.message ||
      data.result ||
      data.recommendation ||
      data.description ||
      ""
    );
  };

  const getCalories = (data) => {
    if (!data || typeof data !== "object") {
      return null;
    }

    return (
      data.calories ??
      data.totalCalories ??
      data.estimatedCalories ??
      data.calorieValue ??
      data.calorie ??
      null
    );
  };

  const getSuitability = (data) => {
    if (!data || typeof data !== "object") {
      return null;
    }

    return (
      data.suitable ??
      data.isSuitable ??
      data.foodSuitable ??
      data.recommended ??
      null
    );
  };

  /* =====================================================
     CALCULATE CALORIES
  ===================================================== */

  const calculateCalories = async () => {
    clearMessages();

    if (!foodName.trim()) {
      setError("Please enter a food name.");
      return;
    }

    if (!quantity || Number(quantity) <= 0) {
      setError("Please enter a valid quantity in grams.");
      return;
    }

    setLoading(true);
    setCalorieResult(null);

    try {
      const response = await fetch(
        "/api/food/calculate-calories",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            foodName: foodName.trim(),
            quantityInGrams: Number(quantity),
          }),
        }
      );
      if (response.status === 401 || response.status === 403) {
  onLogout();
  return;
}

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message || "Unable to calculate calories."
        );
      }

      setCalorieResult(data);
      setSuccess("Calories calculated successfully.");
    } catch (err) {
      setError(
        err.message || "Unable to calculate calories."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     CHECK FOOD SUITABILITY
  ===================================================== */

  const checkSuitability = async () => {
    clearMessages();

    if (!foodName.trim()) {
      setError("Please enter a food name.");
      return;
    }

    if (!quantity || Number(quantity) <= 0) {
      setError("Please enter a valid quantity in grams.");
      return;
    }

    setLoading(true);
    setSuitabilityResult(null);

    try {
      const response = await fetch(
        "/api/food/check-suitability",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            foodName: foodName.trim(),
            quantityInGrams: Number(quantity),
          }),
        }
      );
      if (response.status === 401 || response.status === 403) {
  onLogout();
  return;
}

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message ||
              "Unable to check food suitability."
        );
      }

      setSuitabilityResult(data);
    } catch (err) {
      setError(
        err.message ||
          "Unable to check food suitability."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     PERSONAL CALORIES
  ===================================================== */

  const calculatePersonalCalories = async () => {
    clearMessages();

    if (!foodName.trim()) {
      setError("Please enter a food name.");
      return;
    }

    if (!quantity || Number(quantity) <= 0) {
      setError("Please enter a valid quantity in grams.");
      return;
    }

    setLoading(true);
    setPersonalResult(null);

    try {
      const response = await fetch(
        "/api/food/personal-calories",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            foodName: foodName.trim(),
            quantityInGrams: Number(quantity),
          }),
        }
      );
      if (response.status === 401 || response.status === 403) {
  onLogout();
  return;
}

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message ||
              "Unable to calculate personal calories."
        );
      }

      setPersonalResult(data);
    } catch (err) {
      setError(
        err.message ||
          "Unable to calculate personal calories."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     DAILY DIET
  ===================================================== */

  const loadDailyDiet = async () => {
    clearMessages();

    setLoading(true);
    setDietResult(null);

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
      if (response.status === 401 || response.status === 403) {
  onLogout();
  return;
}

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message ||
              "Unable to load diet guidance."
        );
      }

      setDietResult(data);
    } catch (err) {
      setError(
        err.message ||
          "Unable to load daily diet guidance."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     FOOD PHOTO
  ===================================================== */

  const handlePhotoChange = (event) => {
    clearMessages();

    const file = event.target.files[0];

    if (!file) {
      setPhotoFile(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setPhotoFile(null);
      setError(
        "Please select a JPG, PNG, or WEBP image."
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setPhotoFile(null);
      setError(
        "Food image must be less than 10 MB."
      );
      return;
    }

    setPhotoFile(file);
    setPhotoResult("");
  };

  const analyzeFoodPhoto = async () => {
    clearMessages();

    if (!photoFile) {
      setError("Please select a food image first.");
      return;
    }

    setPhotoLoading(true);
    setPhotoResult("");

    try {
      const formData = new FormData();

      formData.append("file", photoFile);

      const response = await fetch(
        "/api/food/analyze-photo",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );
      if (response.status === 401 || response.status === 403) {
  onLogout();
  return;
}

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message ||
              "Food image analysis failed."
        );
      }

      setPhotoResult(
        typeof data === "string"
          ? data
          : JSON.stringify(data, null, 2)
      );

      setSuccess(
        "Food image analyzed successfully."
      );
    } catch (err) {
      setError(
        err.message ||
          "Unable to analyze food image."
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  return (
    <div className="food-page">

      <div className="food-container">

        {/* HEADER */}

        <div className="food-header">

          <div>
            <span className="food-badge">
              FOOD & NUTRITION
            </span>

            <h1 className="food-title">
              Food & Calorie Assistant
            </h1>

            <p className="food-subtitle">
              Estimate calories, check food suitability,
              get personal calorie guidance and analyze
              food images.
            </p>
          </div>

          <button
            className="food-back-btn"
            onClick={onBack}
          >
            ← Back to Dashboard
          </button>

        </div>

        {/* MESSAGES */}

        {error && (
          <div className="food-error">
            {error}
          </div>
        )}

        {success && (
          <div className="food-success">
            {success}
          </div>
        )}

        {/* =================================================
            FOOD INPUT
        ================================================= */}

        <div className="food-card">

          <h2>
            Food Information
          </h2>

          <p className="food-card-description">
            Enter the food item and quantity you want
            to analyze.
          </p>

          <div className="food-input-grid">

            <div className="food-input-group">

              <label>
                Food Name
              </label>

              <input
                type="text"
                value={foodName}
                onChange={(event) =>
                  setFoodName(event.target.value)
                }
                placeholder="Example: Rice"
              />

            </div>

            <div className="food-input-group">

              <label>
                Quantity (grams)
              </label>

              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(event) =>
                  setQuantity(event.target.value)
                }
                placeholder="Example: 200"
              />

            </div>

          </div>

          <div className="food-action-grid">

            <button
              className="food-primary-btn"
              onClick={calculateCalories}
              disabled={loading}
            >
              Calculate Calories
            </button>

            <button
              className="food-secondary-btn"
              onClick={checkSuitability}
              disabled={loading}
            >
              Check Suitability
            </button>

            <button
              className="food-secondary-btn"
              onClick={calculatePersonalCalories}
              disabled={loading}
            >
              Personal Calories
            </button>

          </div>

        </div>

        {/* =================================================
            RESULTS
        ================================================= */}

        <div className="food-result-grid">

          {/* CALORIES */}

          {calorieResult && (
            <div className="food-result-card">

              <div className="result-icon">
                🔥
              </div>

              <h3>
                Calorie Result
              </h3>

              {getCalories(calorieResult) !== null && (
                <div className="calorie-value">
                  {getCalories(calorieResult)}
                  <span>
                    kcal
                  </span>
                </div>
              )}

              {getMessage(calorieResult) && (
                <p>
                  {getMessage(calorieResult)}
                </p>
              )}

              {typeof calorieResult === "object" && (
                <pre className="food-json">
                  {JSON.stringify(
                    calorieResult,
                    null,
                    2
                  )}
                </pre>
              )}

            </div>
          )}

          {/* SUITABILITY */}

          {suitabilityResult && (
            <div className="food-result-card">

              <div className="result-icon">
                🥗
              </div>

              <h3>
                Food Suitability
              </h3>

              {getSuitability(
                suitabilityResult
              ) !== null && (
                <div
                  className={`suitability-value ${
                    getSuitability(
                      suitabilityResult
                    )
                      ? "suitable"
                      : "not-suitable"
                  }`}
                >
                  {getSuitability(
                    suitabilityResult
                  )
                    ? "Suitable"
                    : "Not Suitable"}
                </div>
              )}

              {getMessage(
                suitabilityResult
              ) && (
                <p>
                  {getMessage(
                    suitabilityResult
                  )}
                </p>
              )}

              {typeof suitabilityResult ===
                "object" && (
                <pre className="food-json">
                  {JSON.stringify(
                    suitabilityResult,
                    null,
                    2
                  )}
                </pre>
              )}

            </div>
          )}

          {/* PERSONAL */}

          {personalResult && (
            <div className="food-result-card">

              <div className="result-icon">
                👤
              </div>

              <h3>
                Personal Calorie Guidance
              </h3>

              {getCalories(personalResult) !==
                null && (
                <div className="calorie-value">
                  {getCalories(personalResult)}
                  <span>
                    kcal
                  </span>
                </div>
              )}

              {getMessage(personalResult) && (
                <p>
                  {getMessage(personalResult)}
                </p>
              )}

              <pre className="food-json">
                {JSON.stringify(
                  personalResult,
                  null,
                  2
                )}
              </pre>

            </div>
          )}

        </div>

        {/* =================================================
            FOOD PHOTO
        ================================================= */}

        <div className="food-card photo-card">

          <div className="section-heading-food">

            <div>
              <span className="food-badge">
                AI VISION
              </span>

              <h2>
                Analyze Food Photo
              </h2>

              <p>
                Upload a food image for an AI-based
                estimate of what the food may contain.
              </p>
            </div>

            <div className="photo-icon">
              📷
            </div>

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

            {photoFile && (
              <div className="photo-selected">
                <strong>
                  Selected:
                </strong>{" "}
                {photoFile.name}
              </div>
            )}

            <button
              className="food-primary-btn photo-analyze-btn"
              onClick={analyzeFoodPhoto}
              disabled={!photoFile || photoLoading}
            >
              {photoLoading
                ? "Analyzing Image..."
                : "Analyze Food Image"}
            </button>

          </div>

          {photoResult && (
            <div className="photo-result">

              <h3>
                AI Food Analysis
              </h3>

              <div className="photo-result-text">
                {photoResult}
              </div>

            </div>
          )}

          <div className="food-safety-note">

            <strong>
              Important
            </strong>

            <p>
              Food-image calorie estimates are approximate.
              Image analysis cannot reliably determine exact
              portion size, ingredients, preparation method,
              or nutritional content.
            </p>

          </div>

        </div>

        {/* =================================================
            DAILY DIET
        ================================================= */}

        <div className="food-card diet-card">

          <div className="diet-header">

            <div>
              <span className="food-badge">
                PERSONALIZED
              </span>

              <h2>
                Daily Diet Guidance
              </h2>

              <p>
                Use your saved patient profile to request
                available diet guidance.
              </p>
            </div>

            <button
              className="food-primary-btn"
              onClick={loadDailyDiet}
              disabled={loading}
            >
              {loading
                ? "Loading..."
                : "Get Diet Guidance"}
            </button>

          </div>

          {dietResult && (
            <div className="diet-result">

              <pre className="food-json">
                {typeof dietResult === "string"
                  ? dietResult
                  : JSON.stringify(
                      dietResult,
                      null,
                      2
                    )}
              </pre>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default Food;