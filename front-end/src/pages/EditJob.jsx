import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API_BASE_URL from "../config/api";

function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    type: "",
    salary: "",
    experience: "",
    description: "",
    skills: ""
  });

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        if (!token) {
          throw new Error("Please login first.");
        }

        const response = await fetch(
          `${API_BASE_URL}/api/jobs/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Job not found");
        }

        const job = data.job || data;

        setFormData({
          title: job.title || "",
          company: job.company || "",
          location: job.location || "",
          type: job.type || "",
          salary: job.salary || "",
          experience: job.experience || "",
          description: job.description || "",
          skills: Array.isArray(job.skills)
            ? job.skills.join(", ")
            : ""
        });

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!token) {
      setError("Please login first.");
      return;
    }

    setUpdating(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/jobs/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: formData.title.trim(),
            company: formData.company.trim(),
            location: formData.location.trim(),
            type: formData.type.trim(),
            salary: formData.salary.trim(),
            experience: formData.experience.trim(),
            description: formData.description.trim(),
            skills: formData.skills
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Job update failed");
      }

      alert("Job updated successfully!");
      navigate("/manage-jobs");

    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <h2>Loading job...</h2>;
  }

  if (error && !formData.title) {
    return (
      <div className="edit-job-container">
        <p style={{ color: "red" }}>{error}</p>
        <button onClick={() => navigate("/manage-jobs")}>
          Back to Manage Jobs
        </button>
      </div>
    );
  }

  return (
    <div className="edit-job-container">
      <h2>Edit Job</h2>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      <form onSubmit={handleSubmit}>
        {[
          ["title", "Job Title"],
          ["company", "Company"],
          ["location", "Location"],
          ["type", "Job Type"],
          ["salary", "Salary"],
          ["experience", "Experience"]
        ].map(([name, placeholder]) => (
          <input
            key={name}
            type="text"
            name={name}
            placeholder={placeholder}
            value={formData[name]}
            onChange={handleChange}
            required
          />
        ))}

        <textarea
          name="description"
          placeholder="Job Description"
          value={formData.description}
          onChange={handleChange}
          rows="7"
          required
        />

        <input
          type="text"
          name="skills"
          placeholder="Skills (comma separated)"
          value={formData.skills}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={updating}>
          {updating ? "Updating..." : "Update Job"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/manage-jobs")}
          disabled={updating}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}

export default EditJob;
