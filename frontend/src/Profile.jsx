import { useEffect, useState } from "react";

function Profile({ onBack }) {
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
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const token =
      localStorage.getItem("mediassist_token");

    if (!token) {
      setMessage("Please login again.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        "/api/patient/profile",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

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
          emergencyContact:
            data.emergencyContact ?? "",
        });

        setBmi(data.bmi ?? "--");

        setBmiCategory(
          data.bmiCategory ??
            data.bmiStatus ??
            ""
        );

        setProfileExists(true);
      } else if (response.status === 404) {
        setProfileExists(false);
      } else {
        const text = await response.text();

        setMessage(
          text || "Unable to load profile."
        );
      }
    } catch (error) {
      setMessage(
        "Could not connect to the backend."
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
  };

  const calculateLocalBmi = () => {
    const height =
      Number(form.height);

    const weight =
      Number(form.weight);

    if (
      !height ||
      !weight ||
      height <= 0 ||
      weight <= 0
    ) {
      setBmi("--");
      setBmiCategory("");
      return;
    }

    const heightMeters =
      height / 100;

    const calculated =
      weight /
      (heightMeters * heightMeters);

    const rounded =
      calculated.toFixed(2);

    setBmi(rounded);

    if (calculated < 18.5) {
      setBmiCategory("Underweight");
    } else if (calculated < 25) {
      setBmiCategory("Normal weight");
    } else if (calculated < 30) {
      setBmiCategory("Overweight");
    } else {
      setBmiCategory("Obesity");
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");

    const token =
      localStorage.getItem("mediassist_token");

    if (!token) {
      setMessage("Please login again.");
      setSaving(false);
      return;
    }

    const requestBody = {
      fullName:
        form.fullName.trim(),

      dateOfBirth:
        form.dateOfBirth || null,

      gender:
        form.gender,

      height:
        form.height === ""
          ? null
          : Number(form.height),

      weight:
        form.weight === ""
          ? null
          : Number(form.weight),

      bloodGroup:
        form.bloodGroup.trim(),

      phone:
        form.phone.trim(),

      address:
        form.address.trim(),

      emergencyContact:
        form.emergencyContact.trim(),
    };

    try {
      const endpoint = profileExists
        ? "/api/patient/profile"
        : "/api/patient/profile";

      const method = profileExists
        ? "PUT"
        : "POST";

      const response = await fetch(
        endpoint,
        {
          method,
          headers: {
            "Content-Type":
              "application/json",
            Authorization:
              `Bearer ${token}`,
          },
          body:
            JSON.stringify(requestBody),
        }
      );

      const responseText =
        await response.text();

      let data;

      try {
        data =
          JSON.parse(responseText);
      } catch {
        data = responseText;
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data?.message ||
              `Profile save failed (${response.status})`
        );
      }

      setProfileExists(true);

      setBmi(
        data.bmi ?? "--"
      );

      setBmiCategory(
        data.bmiCategory ??
          data.bmiStatus ??
          ""
      );

      setMessage(
        profileExists
          ? "Profile updated successfully."
          : "Profile created successfully."
      );

    } catch (error) {
      setMessage(
        error.message ||
          "Could not save profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">
          Loading profile...
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">

      <div className="profile-header">

        <div>
          <p className="small-heading">
            PATIENT PROFILE
          </p>

          <h2>
            Your Health Profile
          </h2>

          <p>
            Keep your personal and health
            information up to date.
          </p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={onBack}
        >
          ← Back to Dashboard
        </button>

      </div>


      <div className="profile-layout">

        {/* PROFILE FORM */}

        <form
          className="profile-form-card"
          onSubmit={saveProfile}
        >

          <h3>
            Personal Information
          </h3>

          <div className="profile-grid">

            <div className="input-group">

              <label>
                Full Name
              </label>

              <input
                name="fullName"
                type="text"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />

            </div>


            <div className="input-group">

              <label>
                Date of Birth
              </label>

              <input
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange}
                required
              />

            </div>


            <div className="input-group">

              <label>
                Gender
              </label>

              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
              >
                <option value="">
                  Select gender
                </option>

                <option value="Male">
                  Male
                </option>

                <option value="Female">
                  Female
                </option>

                <option value="Other">
                  Other
                </option>
              </select>

            </div>


            <div className="input-group">

              <label>
                Blood Group
              </label>

              <select
                name="bloodGroup"
                value={form.bloodGroup}
                onChange={handleChange}
              >
                <option value="">
                  Select blood group
                </option>

                <option value="A+">
                  A+
                </option>

                <option value="A-">
                  A-
                </option>

                <option value="B+">
                  B+
                </option>

                <option value="B-">
                  B-
                </option>

                <option value="AB+">
                  AB+
                </option>

                <option value="AB-">
                  AB-
                </option>

                <option value="O+">
                  O+
                </option>

                <option value="O-">
                  O-
                </option>
              </select>

            </div>


            <div className="input-group">

              <label>
                Height (cm)
              </label>

              <input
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

              <label>
                Weight (kg)
              </label>

              <input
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

              <label>
                Phone
              </label>

              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />

            </div>


            <div className="input-group">

              <label>
                Emergency Contact
              </label>

              <input
                name="emergencyContact"
                type="text"
                value={form.emergencyContact}
                onChange={handleChange}
                placeholder="Emergency contact"
              />

            </div>


            <div className="input-group full-width">

              <label>
                Address
              </label>

              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter your address"
                rows="4"
              />

            </div>

          </div>


          {message && (
            <div className="message">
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
              ? "Update Profile"
              : "Create Profile"}
          </button>

        </form>


        {/* BMI CARD */}

        <div className="bmi-card">

          <div className="bmi-icon">
            ⚖️
          </div>

          <p className="small-heading">
            BMI
          </p>

          <div className="bmi-value">
            {bmi}
          </div>

          <h3>
            {bmiCategory ||
              "Enter your height and weight"}
          </h3>

          <p>
            BMI is calculated from height
            and weight. It is a general
            screening measure and does not
            by itself diagnose a health
            condition.
          </p>

          <div className="bmi-info">

            <div>
              <span>
                Underweight
              </span>
              <strong>
                &lt; 18.5
              </strong>
            </div>

            <div>
              <span>
                Normal
              </span>
              <strong>
                18.5 – 24.9
              </strong>
            </div>

            <div>
              <span>
                Overweight
              </span>
              <strong>
                25 – 29.9
              </strong>
            </div>

            <div>
              <span>
                Obesity
              </span>
              <strong>
                30+
              </strong>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Profile;