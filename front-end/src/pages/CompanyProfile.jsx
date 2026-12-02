import { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";

function CompanyProfile() {
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    website: "",
    email: "",
    description: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        if (!token) {
          throw new Error("Please login first.");
        }

        const response = await fetch(
          `${API_BASE_URL}/api/company`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load company profile"
          );
        }

        const company = data.company || data;

        if (company && company.name) {
          setFormData({
            name: company.name || "",
            location: company.location || "",
            website: company.website || "",
            email: company.email || "",
            description: company.description || ""
          });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setSaving(true);

    try {
      if (!token) {
        throw new Error("Please login first.");
      }

      const response = await fetch(
        `${API_BASE_URL}/api/company`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save company profile"
        );
      }

      setMessage("Company profile saved successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <h2>Loading company profile...</h2>;
  }

  return (
    <div className="company-profile">
      <h2>Company Profile</h2>

      {message && (
        <p style={{ color: "green" }}>{message}</p>
      )}

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Company Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="location"
          placeholder="Company Location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <input
          type="url"
          name="website"
          placeholder="Company Website"
          value={formData.website}
          onChange={handleChange}
        />

        <input
          type="email"
          name="email"
          placeholder="Company Email"
          value={formData.email}
          onChange={handleChange}
        />

        <textarea
          name="description"
          placeholder="Company Description"
          value={formData.description}
          onChange={handleChange}
          rows="5"
        />

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Company Profile"}
        </button>
      </form>
    </div>
  );
}

export default CompanyProfile;
