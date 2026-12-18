import { useCallback, useEffect, useMemo, useState } from "react";
import { apiUrl } from "./api";
import "./Prescription.css";

function Prescription({ onBack, initialQuery = "", onLogout }) {
  const [activeTab, setActiveTab] = useState(initialQuery ? "directory" : "pdf");

  // PDF Analyzer State
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Manual Medicine Checker State
  const [manualInput, setManualInput] = useState("");
  const [manualResult, setManualResult] = useState(null);
  const [manualLoading, setManualLoading] = useState(false);

  // Medicine Directory State
  const [medicines, setMedicines] = useState([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [directorySearch, setDirectorySearch] = useState(initialQuery);
  const [selectedMedicine, setSelectedMedicine] = useState(null);

  // Add Medicine Modal / Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMed, setNewMed] = useState({
    medicineName: "",
    composition: "",
    uses: "",
    sideEffects: "",
    safetyInformation: "",
  });
  const [addingMed, setAddingMed] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => localStorage.getItem("mediassist_token");

  const loadDirectory = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    setDirectoryLoading(true);
    try {
      const response = await fetch(apiUrl("/api/medicines"), {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401 || response.status === 403) {
        onLogout?.();
        return;
      }

      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : [];
        setMedicines(list);
        if (list.length > 0 && !selectedMedicine) {
          setSelectedMedicine(list[0]);
        }
      }
    } catch {
      // Directory error handled silently unless empty
    } finally {
      setDirectoryLoading(false);
    }
  }, [onLogout, selectedMedicine]);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  useEffect(() => {
    if (initialQuery) {
      setActiveTab("directory");
      setDirectorySearch(initialQuery);
    }
  }, [initialQuery]);

  const filteredMedicines = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter(
      (m) =>
        (m.medicineName || "").toLowerCase().includes(q) ||
        (m.composition || "").toLowerCase().includes(q) ||
        (m.uses || "").toLowerCase().includes(q)
    );
  }, [medicines, directorySearch]);

  const validateAndSetFile = (selectedFile) => {
    setError("");
    setSuccess("");
    setResult(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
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

  const handleFileChange = (event) => {
    validateAndSetFile(event.target.files[0]);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      validateAndSetFile(event.dataTransfer.files[0]);
    }
  };

  const analyzePrescription = async () => {
    if (!file) {
      setError("Please select a prescription PDF.");
      return;
    }

    const token = getToken();
    if (!token) {
      onLogout?.();
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        apiUrl("/api/patient/prescription/analyze-pdf"),
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      if (response.status === 401 || response.status === 403) {
        onLogout?.();
        return;
      }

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
            : data?.message || "Prescription analysis failed."
        );
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to analyze prescription.");
    } finally {
      setLoading(false);
    }
  };

  const analyzeManualNames = async (namesOverride) => {
    const raw = namesOverride !== undefined ? namesOverride : manualInput;
    const names = raw
      .split(/[\n,;]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    if (names.length === 0) {
      setError("Enter at least one medicine name to check.");
      return;
    }

    const token = getToken();
    if (!token) {
      onLogout?.();
      return;
    }

    setManualLoading(true);
    setError("");
    setSuccess("");
    setManualResult(null);

    try {
      const response = await fetch(apiUrl("/api/patient/prescription/analyze"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ medicineNames: names }),
      });

      if (response.status === 401 || response.status === 403) {
        onLogout?.();
        return;
      }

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
            : data?.message || "Medicine check failed."
        );
      }

      setManualResult(data);
    } catch (err) {
      setError(err.message || "Unable to analyze medicine list.");
    } finally {
      setManualLoading(false);
    }
  };

  const handleAddMedicine = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!newMed.medicineName.trim()) {
      setError("Medicine name is required.");
      return;
    }

    const token = getToken();
    setAddingMed(true);

    try {
      const response = await fetch(apiUrl("/api/medicines"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newMed),
      });

      if (response.status === 401 || response.status === 403) {
        onLogout?.();
        return;
      }

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string" ? data : data?.message || "Failed to add medicine."
        );
      }

      setSuccess(`"${data.medicineName}" added to the medicine directory.`);
      setShowAddForm(false);
      setNewMed({
        medicineName: "",
        composition: "",
        uses: "",
        sideEffects: "",
        safetyInformation: "",
      });
      await loadDirectory();
      setSelectedMedicine(data);
    } catch (err) {
      setError(err.message || "Could not add medicine.");
    } finally {
      setAddingMed(false);
    }
  };

  const renderAnalysisResult = (analysisData) => {
    if (!analysisData) return null;

    return (
      <div className="prescription-result-content">
        {analysisData.message && (
          <div className="prescription-message">{analysisData.message}</div>
        )}

        {analysisData.medicines && analysisData.medicines.length > 0 && (
          <div className="medicine-section">
            <div className="section-heading">
              <span>✓</span>
              <h3>
                Medicines Identified ({analysisData.medicines.length})
              </h3>
            </div>

            <div className="medicine-list">
              {analysisData.medicines.map((medicine, index) => (
                <div
                  className="medicine-card"
                  key={medicine.id || `${medicine.medicineName}-${index}`}
                >
                  <div className="medicine-card-header">
                    <div className="medicine-number">{index + 1}</div>
                    <h4>{medicine.medicineName}</h4>
                  </div>

                  <div className="medicine-info">
                    <div className="medicine-info-row">
                      <span>Active Composition</span>
                      <p>
                        {medicine.composition || "Information not available."}
                      </p>
                    </div>
                    <div className="medicine-info-row">
                      <span>Common Uses</span>
                      <p>{medicine.uses || "Information not available."}</p>
                    </div>
                    <div className="medicine-info-row">
                      <span>Possible Side Effects</span>
                      <p>
                        {medicine.sideEffects || "Information not available."}
                      </p>
                    </div>
                    <div className="medicine-info-row">
                      <span>Safety &amp; Precautions</span>
                      <p>
                        {medicine.safetyInformation ||
                          "Information not available."}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {analysisData.safetyWarning && (
          <div className="prescription-result-safety">
            <strong>Medication Safety Notice</strong>
            <p>{analysisData.safetyWarning}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="prescription-page">
      <div className="prescription-container">
        <div className="prescription-header">
          <div>
            <span className="prescription-badge">PHARMACY &amp; RX ASSISTANT</span>
            <h1 className="prescription-title">
              Prescription &amp; Medicine Intelligence
            </h1>
            <p className="prescription-subtitle">
              Upload a prescription PDF, verify a typed medication list, or
              explore the clinical medicine directory.
            </p>
          </div>
          <button
            type="button"
            className="prescription-back-btn no-print"
            onClick={onBack}
          >
            ← Back to Overview
          </button>
        </div>

        <div className="rx-mode-tabs no-print">
          <button
            type="button"
            className={`rx-mode-tab ${activeTab === "pdf" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("pdf");
              setError("");
              setSuccess("");
            }}
          >
            📄 PDF Prescription Scanner
          </button>
          <button
            type="button"
            className={`rx-mode-tab ${activeTab === "manual" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("manual");
              setError("");
              setSuccess("");
            }}
          >
            ✍️ Check Medicine List
          </button>
          <button
            type="button"
            className={`rx-mode-tab ${activeTab === "directory" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("directory");
              setError("");
              setSuccess("");
            }}
          >
            📚 Medicine Encyclopedia ({medicines.length})
          </button>
        </div>

        {error && <div className="prescription-error">{error}</div>}
        {success && <div className="prescription-success">{success}</div>}

        {/* TAB 1: PDF PRESCRIPTION */}
        {activeTab === "pdf" && (
          <div className="prescription-layout">
            <div className="prescription-card no-print">
              <h2>Upload Prescription PDF</h2>
              <p className="prescription-description">
                Select or drop a clear prescription PDF containing tablet or
                medication names.
              </p>

              <div
                className={`prescription-upload-box ${
                  dragActive ? "drag-active" : ""
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <div className="prescription-upload-icon">💊</div>
                <h3>Drop Prescription PDF</h3>
                <p>PDF only · Maximum 10 MB</p>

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
                    <strong>{file.name}</strong>
                  </div>
                )}

                <button
                  type="button"
                  className="prescription-analyze-btn"
                  onClick={analyzePrescription}
                  disabled={!file || loading}
                >
                  {loading ? "Analyzing PDF..." : "Analyze Prescription"}
                </button>
              </div>

              <div className="prescription-safety-box">
                <strong>Important Safety Information</strong>
                <p>
                  Educational medication reference only. Never alter prescribed
                  dosages without consulting your physician or pharmacist.
                </p>
              </div>
            </div>

            <div className="prescription-results-card">
              <div className="prescription-results-header">
                <h2>Analysis Results</h2>
                {result && (
                  <button
                    type="button"
                    className="rx-print-btn no-print"
                    onClick={() => window.print()}
                  >
                    Print Summary
                  </button>
                )}
              </div>

              {!result && !loading && (
                <div className="prescription-empty">
                  <div className="prescription-empty-icon">📋</div>
                  <h3>No prescription analyzed</h3>
                  <p>
                    Upload a prescription PDF on the left, or switch to{" "}
                    <strong>Check Medicine List</strong> to look up medications
                    without a PDF.
                  </p>
                </div>
              )}

              {loading && (
                <div className="prescription-loading">
                  <div className="loading-spinner" />
                  <h3>Identifying prescription medicines...</h3>
                  <p>
                    Matching extracted medication names against the MediAssist
                    AI pharmacy database.
                  </p>
                </div>
              )}

              {result && !loading && renderAnalysisResult(result)}
            </div>
          </div>
        )}

        {/* TAB 2: MANUAL CHECKER */}
        {activeTab === "manual" && (
          <div className="prescription-layout">
            <div className="prescription-card">
              <h2>Check Medicine List</h2>
              <p className="prescription-description">
                Enter one or more medicine names separated by commas or new
                lines to retrieve composition, uses, and safety information.
              </p>

              <textarea
                className="rx-manual-textarea"
                rows="5"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Example: Paracetamol, Metformin, Omeprazole"
              />

              <div className="rx-preset-row">
                <span>Quick Presets:</span>
                <button
                  type="button"
                  className="rx-preset-chip"
                  onClick={() => {
                    const preset = "Paracetamol, Ibuprofen, Cetirizine";
                    setManualInput(preset);
                    analyzeManualNames(preset);
                  }}
                >
                  Fever &amp; Allergy
                </button>
                <button
                  type="button"
                  className="rx-preset-chip"
                  onClick={() => {
                    const preset = "Metformin, Atorvastatin, Losartan";
                    setManualInput(preset);
                    analyzeManualNames(preset);
                  }}
                >
                  Cardiometabolic
                </button>
                <button
                  type="button"
                  className="rx-preset-chip"
                  onClick={() => {
                    const preset = "Amoxicillin, Pantoprazole";
                    setManualInput(preset);
                    analyzeManualNames(preset);
                  }}
                >
                  Infection &amp; Gastric
                </button>
              </div>

              <button
                type="button"
                className="prescription-analyze-btn"
                onClick={() => analyzeManualNames()}
                disabled={manualLoading}
              >
                {manualLoading ? "Checking Medicines..." : "Check Medicines"}
              </button>
            </div>

            <div className="prescription-results-card">
              <div className="prescription-results-header">
                <h2>Medication Details</h2>
              </div>

              {!manualResult && !manualLoading && (
                <div className="prescription-empty">
                  <div className="prescription-empty-icon">🔎</div>
                  <h3>Ready to look up medicines</h3>
                  <p>
                    Enter medicine names or click a preset on the left to view
                    clinical reference profiles.
                  </p>
                </div>
              )}

              {manualLoading && (
                <div className="prescription-loading">
                  <div className="loading-spinner" />
                  <h3>Looking up medicines...</h3>
                </div>
              )}

              {manualResult && !manualLoading && renderAnalysisResult(manualResult)}
            </div>
          </div>
        )}

        {/* TAB 3: MEDICINE ENCYCLOPEDIA */}
        {activeTab === "directory" && (
          <div className="prescription-layout">
            <div className="prescription-card">
              <div className="rx-dir-top">
                <h2>Medicine Catalog</h2>
                <button
                  type="button"
                  className="rx-add-btn"
                  onClick={() => setShowAddForm((v) => !v)}
                >
                  {showAddForm ? "Close" : "+ Add Medicine"}
                </button>
              </div>

              <input
                type="text"
                className="rx-dir-search"
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
                placeholder="Search by name, ingredient, or use..."
              />

              {showAddForm && (
                <form className="rx-add-form" onSubmit={handleAddMedicine}>
                  <input
                    type="text"
                    placeholder="Medicine Name (e.g. Cetirizine)"
                    value={newMed.medicineName}
                    onChange={(e) =>
                      setNewMed({ ...newMed, medicineName: e.target.value })
                    }
                    required
                  />
                  <input
                    type="text"
                    placeholder="Composition (e.g. Cetirizine HCl 10 mg)"
                    value={newMed.composition}
                    onChange={(e) =>
                      setNewMed({ ...newMed, composition: e.target.value })
                    }
                  />
                  <textarea
                    rows="2"
                    placeholder="Common Uses"
                    value={newMed.uses}
                    onChange={(e) =>
                      setNewMed({ ...newMed, uses: e.target.value })
                    }
                  />
                  <textarea
                    rows="2"
                    placeholder="Possible Side Effects"
                    value={newMed.sideEffects}
                    onChange={(e) =>
                      setNewMed({ ...newMed, sideEffects: e.target.value })
                    }
                  />
                  <textarea
                    rows="2"
                    placeholder="Safety Information"
                    value={newMed.safetyInformation}
                    onChange={(e) =>
                      setNewMed({
                        ...newMed,
                        safetyInformation: e.target.value,
                      })
                    }
                  />
                  <button
                    type="submit"
                    className="prescription-analyze-btn"
                    disabled={addingMed}
                  >
                    {addingMed ? "Saving..." : "Save to Directory"}
                  </button>
                </form>
              )}

              {directoryLoading ? (
                <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                  Loading medicine catalog...
                </p>
              ) : filteredMedicines.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                  No medicines matched &ldquo;{directorySearch}&rdquo;.
                </p>
              ) : (
                <div className="rx-dir-list">
                  {filteredMedicines.map((med) => (
                    <button
                      key={med.id}
                      type="button"
                      className={`rx-dir-item ${
                        selectedMedicine?.id === med.id ? "active" : ""
                      }`}
                      onClick={() => setSelectedMedicine(med)}
                    >
                      <strong>{med.medicineName}</strong>
                      <span>{med.composition || "Composition not listed"}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="prescription-results-card">
              <div className="prescription-results-header">
                <h2>Clinical Drug Monograph</h2>
              </div>

              {!selectedMedicine ? (
                <div className="prescription-empty">
                  <div className="prescription-empty-icon">💊</div>
                  <h3>Select a medicine</h3>
                  <p>
                    Choose any medicine from the directory to review its active
                    composition, clinical uses, side effects, and safety notes.
                  </p>
                </div>
              ) : (
                <div className="medicine-card" style={{ marginTop: "18px" }}>
                  <div className="medicine-card-header">
                    <div className="medicine-number">Rx</div>
                    <h4>{selectedMedicine.medicineName}</h4>
                  </div>

                  <div className="medicine-info">
                    <div className="medicine-info-row">
                      <span>Active Composition</span>
                      <p>
                        {selectedMedicine.composition ||
                          "Information not available."}
                      </p>
                    </div>
                    <div className="medicine-info-row">
                      <span>Therapeutic Uses</span>
                      <p>
                        {selectedMedicine.uses || "Information not available."}
                      </p>
                    </div>
                    <div className="medicine-info-row">
                      <span>Possible Side Effects</span>
                      <p>
                        {selectedMedicine.sideEffects ||
                          "Information not available."}
                      </p>
                    </div>
                    <div className="medicine-info-row">
                      <span>Safety &amp; Precautions</span>
                      <p>
                        {selectedMedicine.safetyInformation ||
                          "Information not available."}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Prescription;
