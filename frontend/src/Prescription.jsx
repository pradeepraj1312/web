import { useState } from "react";
import "./Prescription.css";

function Prescription({ onBack }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("mediassist_token");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    setError("");
    setResult(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setError("Please select a PDF file.");
      setFile(null);
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("PDF must be less than 10 MB.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const analyzePrescription = async () => {
    if (!file) {
      setError("Please select a prescription PDF.");
      return;
    }

    if (!token) {
      setError("Your session has expired. Please login again.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "/api/patient/prescription/analyze-pdf",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const text = await response.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message || "Prescription analysis failed."
        );
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message || "Unable to analyze prescription."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="prescription-page">

      <div className="prescription-container">

        {/* HEADER */}

        <div className="prescription-header">

          <div>
            <span className="prescription-badge">
              PRESCRIPTION ASSISTANT
            </span>

            <h1 className="prescription-title">
              Prescription Analysis
            </h1>

            <p className="prescription-subtitle">
              Upload a prescription PDF to identify
              medicines and understand their information.
            </p>
          </div>

          <button
            className="prescription-back-btn"
            onClick={onBack}
          >
            ← Back to Dashboard
          </button>

        </div>

        {/* ERROR */}

        {error && (
          <div className="prescription-error">
            {error}
          </div>
        )}

        {/* MAIN */}

        <div className="prescription-layout">

          {/* UPLOAD */}

          <div className="prescription-card">

            <h2>
              Upload Prescription
            </h2>

            <p className="prescription-description">
              Select a clear PDF prescription containing
              medicine or tablet names.
            </p>

            <div className="prescription-upload-box">

              <div className="prescription-upload-icon">
                💊
              </div>

              <h3>
                Select Prescription PDF
              </h3>

              <p>
                PDF only · Maximum 10 MB
              </p>

              <input
                id="prescription-file"
                type="file"
                accept="application/pdf"
                className="prescription-file-input"
                onChange={handleFileChange}
              />

              <label
                htmlFor="prescription-file"
                className="prescription-select-btn"
              >
                Choose PDF
              </label>

              {file && (
                <div className="prescription-selected-file">
                  <strong>Selected file:</strong>
                  <br />
                  {file.name}
                </div>
              )}

              <button
                className="prescription-analyze-btn"
                onClick={analyzePrescription}
                disabled={!file || loading}
              >
                {loading
                  ? "Analyzing..."
                  : "Analyze Prescription"}
              </button>

            </div>

            <div className="prescription-safety-box">

              <strong>
                Important Safety Information
              </strong>

              <p>
                This feature provides educational information
                about medicines. It does not replace advice
                from a qualified healthcare professional.
              </p>

            </div>

          </div>

          {/* RESULTS */}

          <div className="prescription-results-card">

            <div className="prescription-results-header">
              <h2>
                Analysis Results
              </h2>
            </div>

            {!result && !loading && (
              <div className="prescription-empty">

                <div className="prescription-empty-icon">
                  📋
                </div>

                <h3>
                  No prescription analyzed
                </h3>

                <p>
                  Upload a PDF and click
                  "Analyze Prescription".
                </p>

              </div>
            )}

            {loading && (
              <div className="prescription-loading">

                <div className="loading-spinner"></div>

                <h3>
                  Analyzing prescription...
                </h3>

                <p>
                  MediAssist AI is identifying the
                  medicines in your prescription.
                </p>

              </div>
            )}

            {result && !loading && (
              <div className="prescription-result-content">

                {/* MESSAGE */}

                {result.message && (
                  <div className="prescription-message">
                    {result.message}
                  </div>
                )}

                {/* MEDICINES */}

                {result.medicines &&
                  result.medicines.length > 0 && (
                    <div className="medicine-section">

                      <div className="section-heading">
                        <span>✓</span>

                        <h3>
                          Medicines Identified
                        </h3>
                      </div>

                      <div className="medicine-list">

                        {result.medicines.map(
                          (medicine, index) => (
                            <div
                              className="medicine-card"
                              key={
                                medicine.id || index
                              }
                            >

                              <div className="medicine-card-header">

                                <div className="medicine-number">
                                  {index + 1}
                                </div>

                                <h4>
                                  {medicine.medicineName}
                                </h4>

                              </div>

                              <div className="medicine-info">

                                <div className="medicine-info-row">

                                  <span>
                                    Composition
                                  </span>

                                  <p>
                                    {medicine.composition ||
                                      "Information not available."}
                                  </p>

                                </div>

                                <div className="medicine-info-row">

                                  <span>
                                    Uses
                                  </span>

                                  <p>
                                    {medicine.uses ||
                                      "Information not available."}
                                  </p>

                                </div>

                                <div className="medicine-info-row">

                                  <span>
                                    Possible Side Effects
                                  </span>

                                  <p>
                                    {medicine.sideEffects ||
                                      "Information not available."}
                                  </p>

                                </div>

                                <div className="medicine-info-row">

                                  <span>
                                    Safety Information
                                  </span>

                                  <p>
                                    {medicine.safetyInformation ||
                                      "Information not available."}
                                  </p>

                                </div>

                              </div>

                            </div>
                          )
                        )}

                      </div>

                    </div>
                  )}

                {/* SAFETY WARNING */}

                {result.safetyWarning && (
                  <div className="prescription-result-safety">

                    <strong>
                      Safety Note
                    </strong>

                    <p>
                      {result.safetyWarning}
                    </p>

                  </div>
                )}

              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}

export default Prescription;z