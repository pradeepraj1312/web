import { useEffect, useState } from "react";
import "./MedicalReports.css";

function MedicalReports({ onBack }) {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("mediassist_token");

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/patient/reports", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const text = await response.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message || "Unable to load medical reports."
        );
      }

      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message || "Unable to load medical reports."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event) => {
    setError("");
    setSuccess("");

    const file = event.target.files[0];

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (file.type !== "application/pdf") {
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

  const handleUpload = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedFile) {
      setError("Please choose a PDF medical report first.");
      return;
    }

    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();

      formData.append("file", selectedFile);

      const response = await fetch(
        "/api/patient/reports/upload",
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

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message || "Medical report upload failed."
        );
      }

      setSuccess(
        "Medical report uploaded and analyzed successfully."
      );

      setSelectedFile(null);

      const fileInput =
        document.getElementById("medical-report-file");

      if (fileInput) {
        fileInput.value = "";
      }

      await loadReports();

      if (data && typeof data === "object" && data.id) {
        await handleSelectReport(data.id);
      }
    } catch (err) {
      setError(
        err.message || "Medical report upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSelectReport = async (id) => {
    setError("");
    setLoadingReport(true);

    try {
      const response = await fetch(
        `/api/patient/reports/${id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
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
            : data.message || "Unable to load the report."
        );
      }

      setSelectedReport(data);
    } catch (err) {
      setError(
        err.message || "Unable to open the selected report."
      );
    } finally {
      setLoadingReport(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this medical report?"
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/patient/reports/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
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
            : data.message || "Unable to delete the report."
        );
      }

      setSuccess("Medical report deleted successfully.");

      setReports((previousReports) =>
        previousReports.filter(
          (report) => report.id !== id
        )
      );

      if (selectedReport?.id === id) {
        setSelectedReport(null);
      }
    } catch (err) {
      setError(
        err.message || "Unable to delete the report."
      );
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) {
      return "Unknown size";
    }

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Unknown date";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleString();
  };

  return (
    <div className="medical-page">
      <div className="medical-container">

        {/* HEADER */}

        <div className="medical-header">

          <div>
            <span className="medical-badge">
              MEDICAL REPORTS
            </span>

            <h1 className="medical-title">
              Medical Report Analysis
            </h1>

            <p className="medical-subtitle">
              Upload a PDF medical report and receive
              an educational explanation.
            </p>
          </div>

          <button
            className="back-dashboard-btn"
            onClick={onBack}
          >
            ← Back to Dashboard
          </button>

        </div>

        {/* MESSAGES */}

        {error && (
          <div className="error-box">
            {error}
          </div>
        )}

        {success && (
          <div className="success-box">
            {success}
          </div>
        )}

        {/* MAIN GRID */}

        <div className="medical-grid">

          {/* UPLOAD CARD */}

          <div className="medical-card">

            <h2 className="medical-card-title">
              Upload Medical Report
            </h2>

            <p className="medical-card-description">
              Upload your medical report in PDF format.
              MediAssist AI will extract the text and
              provide an educational explanation.
            </p>

            <div className="upload-box">

              <div className="upload-icon">
                📄
              </div>

              <p>
                Select a PDF medical report
              </p>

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
                Choose PDF
              </label>

              {selectedFile && (
                <div className="selected-file">
                  <strong>
                    Selected file:
                  </strong>

                  <br />

                  {selectedFile.name}
                </div>
              )}

              <button
                className="upload-btn"
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
              >
                {uploading
                  ? "Uploading & Analyzing..."
                  : "Upload & Analyze"}
              </button>

            </div>

            <div className="file-rules">

              <strong>
                Supported format
              </strong>

              <br />

              PDF only

              <br />

              Maximum size: 10 MB

            </div>

          </div>

          {/* REPORT LIST */}

          <div className="medical-card">

            <h2 className="medical-card-title">
              Uploaded Reports
            </h2>

            <p className="medical-card-description">
              Select one of your uploaded reports to
              view its extracted text and AI explanation.
            </p>

            {loading ? (
              <div className="loading-box">
                Loading your medical reports...
              </div>
            ) : reports.length === 0 ? (
              <div className="empty-reports">

                <div className="upload-icon">
                  📋
                </div>

                <h3>
                  No reports yet
                </h3>

                <p>
                  Upload your first medical report
                  using the form on the left.
                </p>

              </div>
            ) : (
              <div className="report-list">

                {reports.map((report) => (
                  <div
                    key={report.id}
                    className={`report-item ${
                      selectedReport?.id === report.id
                        ? "active"
                        : ""
                    }`}
                    onClick={() =>
                      handleSelectReport(report.id)
                    }
                  >

                    <div className="report-info">

                      <h3 className="report-name">
                        📄{" "}
                        {report.fileName ||
                          "Medical Report"}
                      </h3>

                      <div className="report-meta">

                        {report.fileType ||
                          "application/pdf"}

                        {" • "}

                        {formatFileSize(
                          report.fileSize
                        )}

                        {" • "}

                        {formatDate(
                          report.uploadedAt
                        )}

                      </div>

                    </div>

                    <button
                      className="delete-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleDelete(report.id);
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

        {/* REPORT DETAILS */}

        <div className="medical-card report-details">

          {!selectedReport ? (
            <div className="empty-reports">

              <div className="upload-icon">
                🔍
              </div>

              <h3>
                Select a report
              </h3>

              <p>
                Choose a report from the list to view
                its extracted information and AI explanation.
              </p>

            </div>
          ) : loadingReport ? (
            <div className="loading-box">
              Loading report details...
            </div>
          ) : (
            <>
              <div className="details-header">

                <div>
                  <h2 className="details-title">
                    {selectedReport.fileName ||
                      "Medical Report"}
                  </h2>

                  <div className="details-meta">
                    Uploaded{" "}
                    {formatDate(
                      selectedReport.uploadedAt
                    )}
                  </div>
                </div>

              </div>

              {/* EXTRACTED TEXT */}

              <div className="analysis-section">

                <h3>
                  Extracted Information
                </h3>

                <div className="analysis-text">
                  {selectedReport.extractedText
                    ? selectedReport.extractedText
                    : "No extracted text is available for this report."}
                </div>

              </div>

              {/* AI ANALYSIS */}

              <div className="analysis-section">

                <h3>
                  AI Explanation
                </h3>

                <div className="analysis-text">
                  {selectedReport.aiAnalysis
                    ? selectedReport.aiAnalysis
                    : "No AI analysis is available for this report."}
                </div>

              </div>

              {/* SAFETY NOTICE */}

              <div className="analysis-section">

                <h3>
                  Safety Note
                </h3>

                <div className="analysis-text">
                  This AI-generated explanation is for
                  educational purposes only. It does not
                  provide a medical diagnosis and does not
                  replace advice from a qualified healthcare
                  professional.
                </div>

              </div>
            </>
          )}

        </div>

      </div>
    </div>
  );
}

export default MedicalReports;