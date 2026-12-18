import { useCallback, useEffect, useState } from "react";
import { apiUrl } from "./api";
import ConfirmModal from "./components/ConfirmModal";
import "./Profile.css";

function Profile({ onBack, onProfileUpdated, onLogout }) {
  const [form, setForm] = useState({
    fullName: "",
    dateOfBirth: "",
    gender: "",
    height: "",
    weight: "",
    bloodGroup: "",
    phone: "",
    address: "",
    emergencyContact: "",
  });

  const [profileExists, setProfileExists] = useState(false);
  const [bmi, setBmi] = useState("--");
  const [bmiCategory, setBmiCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const getToken = () => localStorage.getItem("mediassist_token");

  const loadProfile = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setIsError(true);
      setMessage("Please login again.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(apiUrl("/api/patient/profile"), {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401 || response.status === 403) {
        onLogout?.();
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setForm({
          fullName: data.fullName ?? "",
          dateOfBirth: data.dateOfBirth ?? "",
          gender: data.gender ?? "",
          height: data.height ?? "",
          weight: data.weight ?? "",
          bloodGroup: data.bloodGroup ?? "",
          phone: data.phone ?? "",
          address: data.address ?? "",
          emergencyContact: data.emergencyContact ?? "",
        });
        setBmi(
          data.bmi !== null && data.bmi !== undefined
            ? Number(data.bmi).toFixed(2)
            : "--"
        );
        setBmiCategory(data.bmiCategory ?? data.bmiStatus ?? "");
        setProfileExists(true);
      } else if (response.status === 404) {
        setProfileExists(false);
      } else {
        const text = await response.text();
        setIsError(true);
        setMessage(text || "Unable to load profile.");
      }
    } catch {
      setIsError(true);
      setMessage("Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const calculateLocalBmi = () => {
    const height = Number(form.height);
    const weight = Number(form.weight);

    if (!height || !weight || height <= 0 || weight <= 0) {
      setBmi("--");
      setBmiCategory("");
      return;
    }

    const heightMeters = height / 100;
    const calculated = weight / (heightMeters * heightMeters);
    setBmi(calculated.toFixed(2));

    if (calculated < 18.5) setBmiCategory("Underweight");
    else if (calculated < 25) setBmiCategory("Normal weight");
    else if (calculated < 30) setBmiCategory("Overweight");
    else setBmiCategory("Obesity");
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setIsError(false);

    const token = getToken();
    if (!token) {
      onLogout?.();
      return;
    }

    const requestBody = {
      fullName: form.fullName.trim(),
      dateOfBirth: form.dateOfBirth || null,
      gender: form.gender,
      height: form.height === "" ? null : Number(form.height),
      weight: form.weight === "" ? null : Number(form.weight),
      bloodGroup: form.bloodGroup.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      emergencyContact: form.emergencyContact.trim(),
    };

    try {
      const method = profileExists ? "PUT" : "POST";
      const response = await fetch(apiUrl("/api/patient/profile"), {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (response.status === 401 || response.status === 403) {
        onLogout?.();
        return;
      }

      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        data = responseText;
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data?.message || `Profile save failed (${response.status})`
        );
      }

      const wasExisting = profileExists;
      setProfileExists(true);
      setBmi(
        data.bmi !== null && data.bmi !== undefined
          ? Number(data.bmi).toFixed(2)
          : "--"
      );
      setBmiCategory(data.bmiCategory ?? data.bmiStatus ?? "");
      setMessage(
        wasExisting
          ? "Profile updated successfully."
          : "Profile created successfully."
      );
      onProfileUpdated?.();
    } catch (err) {
      setIsError(true);
      setMessage(err.message || "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProfile = async () => {
    const token = getToken();
    setDeleting(true);
    setMessage("");
    setIsError(false);

    try {
      const response = await fetch(apiUrl("/api/patient/profile"), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Could not delete profile.");
      }

      setProfileExists(false);
      setForm({
        fullName: "",
        dateOfBirth: "",
        gender: "",
        height: "",
        weight: "",
        bloodGroup: "",
        phone: "",
        address: "",
        emergencyContact: "",
      });
      setBmi("--");
      setBmiCategory("");
      setConfirmDeleteOpen(false);
      setMessage("Patient profile deleted.");
      onProfileUpdated?.();
    } catch (err) {
      setIsError(true);
      setMessage(err.message || "Could not delete profile.");
    } finally {
      setDeleting(false);
    }
  };

  const getHealthyWeightRange = () => {
    const h = Number(form.height);
    if (!h || h <= 0) return null;
    const m = h / 100;
    const minKg = (18.5 * m * m).toFixed(1);
    const maxKg = (24.9 * m * m).toFixed(1);
    return `${minKg} – ${maxKg} kg`;
  };

  const getAge = () => {
    if (!form.dateOfBirth) return null;
    const dob = new Date(form.dateOfBirth);
    if (Number.isNaN(dob.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - dob.getFullYear();
    const m = now.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age -= 1;
    return age;
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">Loading your health profile...</div>
      </div>
    );
  }

  const healthyRange = getHealthyWeightRange();
  const age = getAge();

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <div>
            <span className="small-heading">PATIENT HEALTH RECORD</span>
            <h2>Your Health Profile &amp; Medical ID</h2>
            <p>
              Keep your vitals, blood group, and emergency contact current for
              personalized BMI and nutrition guidance.
            </p>
          </div>
          <div className="profile-header-actions no-print">
            {profileExists && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => window.print()}
              >
                Print Medical ID
              </button>
            )}
            <button
              type="button"
              className="secondary-button"
              onClick={onBack}
            >
              ← Back to Overview
            </button>
          </div>
        </div>

        <div className="profile-layout">
          {/* PROFILE FORM */}
          <form className="profile-form-card no-print" onSubmit={saveProfile}>
            <div className="profile-form-top">
              <h3>Personal &amp; Vitals Information</h3>
              {profileExists && (
                <button
                  type="button"
                  className="profile-delete-link"
                  onClick={() => setConfirmDeleteOpen(true)}
                >
                  Delete Profile
                </button>
              )}
            </div>

            <div className="profile-grid">
              <div className="input-group">
                <label htmlFor="prof-fullname">Full Name</label>
                <input
                  id="prof-fullname"
                  name="fullName"
                  type="text"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="prof-dob">
                  Date of Birth {age !== null ? `(${age} yrs)` : ""}
                </label>
                <input
                  id="prof-dob"
                  name="dateOfBirth"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="prof-gender">Gender</label>
                <select
                  id="prof-gender"
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="prof-blood">Blood Group</label>
                <select
                  id="prof-blood"
                  name="bloodGroup"
                  value={form.bloodGroup}
                  onChange={handleChange}
                >
                  <option value="">Select blood group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="prof-height">Height (cm)</label>
                <input
                  id="prof-height"
                  name="height"
                  type="number"
                  min="1"
                  step="0.1"
                  value={form.height}
                  onChange={handleChange}
                  onBlur={calculateLocalBmi}
                  placeholder="e.g. 170"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="prof-weight">Weight (kg)</label>
                <input
                  id="prof-weight"
                  name="weight"
                  type="number"
                  min="1"
                  step="0.1"
                  value={form.weight}
                  onChange={handleChange}
                  onBlur={calculateLocalBmi}
                  placeholder="e.g. 65"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="prof-phone">Phone Number</label>
                <input
                  id="prof-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="e.g. +91 98765 43210"
                />
              </div>

              <div className="input-group">
                <label htmlFor="prof-emergency">Emergency Contact</label>
                <input
                  id="prof-emergency"
                  name="emergencyContact"
                  type="text"
                  value={form.emergencyContact}
                  onChange={handleChange}
                  placeholder="Name & phone number"
                />
              </div>

              <div className="input-group full-width">
                <label htmlFor="prof-address">Address</label>
                <textarea
                  id="prof-address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter your residential address"
                  rows="3"
                />
              </div>
            </div>

            {message && (
              <div className={`message ${isError ? "error" : "success"}`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              className="primary-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : profileExists
                ? "Update Health Profile"
                : "Create Health Profile"}
            </button>
          </form>

          {/* RIGHT SIDE: BMI CARD + EMERGENCY MEDICAL ID */}
          <div className="profile-side-col">
            <div className="bmi-card">
              <div className="bmi-icon">⚖️</div>
              <span className="small-heading">BODY MASS INDEX</span>
              <div className="bmi-value">{bmi}</div>
              <h3>{bmiCategory || "Enter height & weight"}</h3>
              {healthyRange && (
                <div className="healthy-range-pill">
                  Healthy weight for your height: <strong>{healthyRange}</strong>
                </div>
              )}
              <p>
                BMI is a screening estimate calculated from height and weight. It
                does not account for muscle mass or diagnose health conditions.
              </p>

              <div className="bmi-info">
                <div>
                  <span>Underweight</span>
                  <strong>&lt; 18.5</strong>
                </div>
                <div>
                  <span>Normal</span>
                  <strong>18.5 – 24.9</strong>
                </div>
                <div>
                  <span>Overweight</span>
                  <strong>25.0 – 29.9</strong>
                </div>
                <div>
                  <span>Obesity</span>
                  <strong>30.0+</strong>
                </div>
              </div>
            </div>

            <div className="medical-id-preview">
              <div className="id-card-top">
                <div>
                  <span>MEDIASSIST AI</span>
                  <h4>Emergency Medical ID</h4>
                </div>
                <div className="id-blood-badge">
                  {form.bloodGroup || "--"}
                </div>
              </div>
              <div className="id-card-rows">
                <div>
                  <span>Patient</span>
                  <strong>{form.fullName || "--"}</strong>
                </div>
                <div>
                  <span>DOB / Age</span>
                  <strong>
                    {form.dateOfBirth || "--"}
                    {age !== null ? ` (${age} yrs)` : ""}
                  </strong>
                </div>
                <div>
                  <span>Phone</span>
                  <strong>{form.phone || "--"}</strong>
                </div>
                <div>
                  <span>Emergency Contact</span>
                  <strong>{form.emergencyContact || "--"}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Delete Health Profile"
        message="Are you sure you want to delete your patient profile? BMI, diet recommendations, and Medical ID fields will be cleared."
        confirmLabel="Delete Profile"
        loading={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDeleteProfile}
      />
    </div>
  );
}

export default Profile;
