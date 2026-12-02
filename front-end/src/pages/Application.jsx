import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function Application() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const jobId = searchParams.get("job");
  const token = localStorage.getItem("token");

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    resume: "",
    coverLetter: ""
  });

  // Fetch selected job
  useEffect(() => {
    const fetchJob = async () => {
      if (!jobId) {
        setError("Job ID is missing.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/jobs/${jobId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Job not found");
        }

        setJob(data.job || data);
      } catch (err) {
        console.error("Job fetch error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [jobId]);

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Submit application
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!token) {
      alert("Please login before applying for a job.");
      navigate("/login");
      return;
    }

    if (!job?._id) {
      alert("Job details are missing. Please reopen the job.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/applications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            jobId: job._id,
            name: formData.name.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            resume: formData.resume.trim(),
            coverLetter: formData.coverLetter.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Application submission failed."
        );
      }

      alert("Application submitted successfully!");

      setFormData({
        name: "",
        email: "",
        phone: "",
        resume: "",
        coverLetter: ""
      });

      navigate("/seeker-dashboard");

    } catch (err) {
      console.error("Application error:", err);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="page">
        <h1>Loading Job...</h1>
      </main>
    );
  }

  if (!job) {
    return (
      <main className="page">
        <h1>Job Not Found</h1>
        <p>{error || "The job you are applying for does not exist."}</p>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="application-page">
        <p className="section-label">JOB APPLICATION</p>

        <h1>Apply for this Job</h1>

        <div className="selected-job">
          <h2>{job.title}</h2>
          <p>
            {job.company} • {job.location}
          </p>
          <p>💰 {job.salary}</p>
        </div>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <form onSubmit={handleSubmit}>
          <div>
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Resume Link</label>
            <input
              type="url"
              name="resume"
              placeholder="Enter resume link"
              value={formData.resume}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Cover Letter</label>
            <textarea
              name="coverLetter"
              placeholder="Write your cover letter..."
              value={formData.coverLetter}
              onChange={handleChange}
              rows="6"
            />
          </div>

          <button
            type="submit"
            className="primary-btn"
            disabled={submitting}
          >
            {submitting
              ? "Submitting..."
              : "Submit Application"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default Application;
