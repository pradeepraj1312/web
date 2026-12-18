import { useCallback, useEffect, useMemo, useState } from "react";
import { apiUrl } from "./api";
import ConfirmModal from "./components/ConfirmModal";
import "./MedicalReports.css";

function MedicalReports({
  onBack,
  onReportsChanged,
  initialReportId,
  onLogout,
}) {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("analysis");
  const [copied, setCopied] = useState(false);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => localStorage.getItem("mediassist_token");

  const handleSelectReport = useCallback(
    async (id) => {
      const token = getToken();
      if (!token) return;

      setError("");
      setLoadingReport(true);
      setCopied(false);

      try {
        const response = await fetch(apiUrl(`/api/patient/reports/${id}`), {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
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
              : data?.message || "Unable to load the report."
          );
        }

        setSelectedReport(data);
        setActiveTab("analysis");
      } catch (err) {
        setError(err.message || "Unable to open the selected report.");
      } finally {
        setLoadingReport(false);
      }
    },
    [onLogout]
  );

  const loadReports = useCallback(async () => {
    const token = getToken();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(apiUrl("/api/patient/reports"), {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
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
            : data?.message || "Unable to load medical reports."
        );
      }

      const list = Array.isArray(data) ? data : [];
      setReports(list);
      return list;
    } catch (err) {
      setError(err.message || "Unable to load medical reports.");
      return [];
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    loadReports().then((list) => {
      if (initialReportId) {
        handleSelectReport(initialReportId);
      } else if (list && list.length > 0) {
        handleSelectReport(list[0].id);
      }
    });
  }, [loadReports, initialReportId, handleSelectReport]);

  const validateAndSetFile = (file) => {
    setError("");
    setSuccess("");

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setSelectedFile(null);
      setError("Only PDF files are supported.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setSelectedFile(null);
      setError("The PDF file must be less than 10 MB.");
      return;
    }

    setSelectedFile(file);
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

  const handleUpload = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedFile) {
      setError("Please choose a PDF medical report first.");
      return;
    }

    const token = getToken();
    if (!token) {
      onLogout?.();
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(apiUrl("/api/patient/reports/upload"), {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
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
            : data?.message || "Medical report upload failed."
        );
      }

      setSuccess("Medical report uploaded and analyzed successfully.");
      setSelectedFile(null);

      const fileInput = document.getElementById("medical-report-file");
      if (fileInput) fileInput.value = "";

      await loadReports();
      onReportsChanged?.();

      if (data && typeof data === "object" && data.id) {
        await handleSelectReport(data.id);
      }
    } catch (err) {
      setError(err.message || "Medical report upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const token = getToken();
    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(apiUrl(`/api/patient/reports/${deleteTarget.id}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401 || response.status === 403) {
        onLogout?.();
        return;
      }

      const text = await response.text();
      if (!response.ok) {
        throw new Error(text || "Unable to delete the report.");
      }

      setSuccess("Medical report deleted successfully.");
      const remaining = reports.filter((r) => r.id !== deleteTarget.id);
      setReports(remaining);

      if (selectedReport?.id === deleteTarget.id) {
        setSelectedReport(null);
      }
      onReportsChanged?.();
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || "Unable to delete the report.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter((r) =>
      (r.fileName || "").toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

  const parseAnalysisSections = (rawText) => {
    if (!rawText) return [];
    const regex = /(?:^|\n)(#{1,3}\s*)?(\d+\.\s+[^\n]+)/g;
    const matches = [];
    let match;
    while ((match = regex.exec(rawText)) !== null) {
      matches.push({
        index: match.index + (match[0].startsWith("\n") ? 1 : 0),
        title: match[2].trim(),
        fullMatchLen: match[0].length - (match[0].startsWith("\n") ? 1 : 0),
      });
    }

    if (matches.length < 2) {
      return [{ title: "Clinical Explanation", body: rawText.trim(), tone: "default" }];
    }

    return matches.map((m, idx) => {
      const start = m.index + m.fullMatchLen;
      const end = idx + 1 < matches.length ? matches[idx + 1].index : rawText.length;
      const body = rawText.slice(start, end).trim();
      const lowerTitle = m.title.toLowerCase();
      let tone = "default";
      if (lowerTitle.includes("review") || lowerTitle.includes("safety")) {
        tone = "warning";
      } else if (lowerTitle.includes("normal")) {
        tone = "success";
      } else if (lowerTitle.includes("summary") || lowerTitle.includes("important")) {
        tone = "info";
      }
      return { title: m.title, body, tone };
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "Unknown size";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Unknown date";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return dateValue;
    return date.toLocaleString();
  };

  const handleCopySummary = () => {
    if (!selectedReport?.aiAnalysis) return;
    navigator.clipboard?.writeText(selectedReport.aiAnalysis);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sections = parseAnalysisSections(selectedReport?.aiAnalysis);

  return (
    <div className="medical-page">
      <div className="medical-container">
        <div className="medical-header">
          <div>
            <span className="medical-badge">CLINICAL DOCUMENT INTELLIGENCE</span>
            <h1 className="medical-title">Medical Report Analysis</h1>
            <p className="medical-subtitle">
              Upload laboratory, radiology, or discharge PDFs for structured
              patient-friendly explanations.
            </p>
          </div>
          <button
            type="button"
            className="back-dashboard-btn no-print"
            onClick={onBack}
          >
            ← Back to Overview
          </button>
        </div>

        {error && <div className="error-box">{error}</div>}
        {success && <div className="success-box">{success}</div>}

        <div className="medical-grid">
          {/* LEFT COLUMN: UPLOAD + SAVED LIST */}
          <div className="medical-sidebar no-print">
            <div className="medical-card">
              <h2 className="medical-card-title">Upload New Report</h2>
              <p className="medical-card-description">
                Drag and drop a PDF lab report (up to 10 MB) to extract values
                and generate a breakdown.
              </p>

              <div
                className={`upload-box ${dragActive ? "drag-active" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <div className="upload-icon">📄</div>
                <p>Drop your PDF here or browse</p>
                <input
                  id="medical-report-file"
                  className="file-input"
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                />
                <label
                  htmlFor="medical-report-file"
                  className="choose-file-btn"
                >
                  Choose PDF File
                </label>

                {selectedFile && (
                  <div className="selected-file">
                    <strong>{selectedFile.name}</strong>
                    <span> · {formatFileSize(selectedFile.size)}</span>
                  </div>
                )}

                <button
                  type="button"
                  className="upload-btn"
                  onClick={handleUpload}
                  disabled={!selectedFile || uploading}
                >
                  {uploading ? "Extracting & Analyzing..." : "Upload & Analyze PDF"}
                </button>
              </div>
            </div>

            <div className="medical-card">
              <div className="reports-list-header">
                <h2 className="medical-card-title">
                  Saved Reports ({reports.length})
                </h2>
              </div>

              <input
                type="text"
                className="reports-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by file name..."
              />

              {loading ? (
                <div className="loading-box">Loading medical reports...</div>
              ) : filteredReports.length === 0 ? (
                <div className="empty-reports">
                  <div className="upload-icon">📋</div>
                  <h3>No matching reports</h3>
                  <p>
                    {reports.length === 0
                      ? "Upload your first PDF medical report above."
                      : "Try a different search keyword."}
                  </p>
                </div>
              ) : (
                <div className="report-list">
                  {filteredReports.map((report) => (
                    <div
                      key={report.id}
                      className={`report-item ${
                        selectedReport?.id === report.id ? "active" : ""
                      }`}
                      onClick={() => handleSelectReport(report.id)}
                    >
                      <div className="report-info">
                        <h3 className="report-name">
                          📄 {report.fileName || "Medical Report"}
                        </h3>
                        <div className="report-meta">
                          {formatFileSize(report.fileSize)} •{" "}
                          {formatDate(report.uploadedAt)}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          setDeleteTarget(report);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: STRUCTURED REPORT VIEWER */}
          <div className="medical-card report-details">
            {!selectedReport && !loadingReport ? (
              <div className="empty-reports" style={{ padding: "70px 24px" }}>
                <div className="upload-icon">🔍</div>
                <h3>Select a medical report</h3>
                <p>
                  Choose an uploaded report from the left panel or upload a new
                  PDF to inspect its structured clinical explanation.
                </p>
              </div>
            ) : loadingReport ? (
              <div className="loading-box">Loading report details...</div>
            ) : (
              <>
                <div className="details-header">
                  <div>
                    <span className="medical-badge" style={{ marginBottom: "8px" }}>
                      REPORT #{selectedReport.id}
                    </span>
                    <h2 className="details-title">
                      {selectedReport.fileName || "Medical Report"}
                    </h2>
                    <div className="details-meta">
                      Uploaded {formatDate(selectedReport.uploadedAt)} •{" "}
                      {formatFileSize(selectedReport.fileSize)}
                    </div>
                  </div>

                  <div className="details-actions no-print">
                    <button
                      type="button"
                      className="report-action-btn"
                      onClick={handleCopySummary}
                      disabled={!selectedReport.aiAnalysis}
                    >
                      {copied ? "✓ Copied" : "Copy Summary"}
                    </button>
                    <button
                      type="button"
                      className="report-action-btn"
                      onClick={() => window.print()}
                    >
                      Print
                    </button>
                  </div>
                </div>

                <div className="report-viewer-tabs no-print">
                  <button
                    type="button"
                    className={`report-tab-btn ${
                      activeTab === "analysis" ? "active" : ""
                    }`}
                    onClick={() => setActiveTab("analysis")}
                  >
                    AI Clinical Explanation
                  </button>
                  <button
                    type="button"
                    className={`report-tab-btn ${
                      activeTab === "extracted" ? "active" : ""
                    }`}
                    onClick={() => setActiveTab("extracted")}
                  >
                    Extracted PDF Text
                  </button>
                </div>

                {activeTab === "analysis" ? (
                  <div className="analysis-cards-stack">
                    {sections.length > 0 ? (
                      sections.map((section, idx) => (
                        <div
                          key={idx}
                          className={`analysis-section tone-${section.tone}`}
                        >
                          <h3>{section.title}</h3>
                          <div className="analysis-text">{section.body}</div>
                        </div>
                      ))
                    ) : (
                      <div className="analysis-section">
                        <div className="analysis-text">
                          No AI analysis is available for this report.
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="analysis-section">
                    <h3>Raw Extracted PDF Text</h3>
                    <div className="analysis-text mono-text">
                      {selectedReport.extractedText ||
                        "No extracted text is available for this report."}
                    </div>
                  </div>
                )}

                <div className="analysis-section tone-warning" style={{ marginTop: "20px" }}>
                  <h3>Clinical Safety Disclaimer</h3>
                  <div className="analysis-text">
                    This explanation is educational only. It does not establish
                    a medical diagnosis or replace interpretation by a licensed
                    healthcare provider.
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Medical Report"
        message={`Are you sure you want to permanently remove "${
          deleteTarget?.fileName || "this report"
        }"? This action cannot be undone.`}
        confirmLabel="Delete Report"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export default MedicalReports;
