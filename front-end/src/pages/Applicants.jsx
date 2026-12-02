import { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";

function Applicants() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const token = localStorage.getItem("token");

  // Fetch all recruiter applications
  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error("Please login to view applicants.");
      }

      const response = await fetch(
        `${API_BASE_URL}/api/applications`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch applicants"
        );
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid applications data received");
      }

      setApplications(data);

    } catch (err) {
      console.error("Applicants error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Update application status
  const updateStatus = async (applicationId, status) => {
    try {
      setUpdatingId(applicationId);

      const response = await fetch(
        `${API_BASE_URL}/api/applications/${applicationId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Status update failed"
        );
      }

      setApplications((previous) =>
        previous.map((application) =>
          application._id === applicationId
            ? {
              ...application,
              status: data.status || status
            }
            : application
        )
      );

      alert("Application status updated successfully!");

    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <h2>Loading applicants...</h2>;
  }

  if (error) {
    return (
      <div className="applicants-container">
        <h2>Applicants</h2>
        <p style={{ color: "red" }}>{error}</p>
        <button onClick={fetchApplications}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="applicants-container">

      <h2>Applicants</h2>

      <p>Total Applications: {applications.length}</p>

      {applications.length === 0 ? (
        <p>No applications received yet.</p>
      ) : (
        applications.map((application) => (

          <div
            className="applicant-card"
            key={application._id}
          >

            <h3>{application.name || "Candidate"}</h3>

            <p>
              <strong>Job:</strong>{" "}
              {application.jobTitle ||
                application.jobId?.title ||
                "N/A"}
            </p>

            <p>
              <strong>Company:</strong>{" "}
              {application.company ||
                application.jobId?.company ||
                "N/A"}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {application.email || "N/A"}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {application.phone || "N/A"}
            </p>

            <p>
              <strong>Resume:</strong>{" "}
              {application.resume ? (
                <a
                  href={application.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Resume
                </a>
              ) : (
                "Not provided"
              )}
            </p>

            <div>
              <strong>Cover Letter:</strong>
              <p>
                {application.coverLetter ||
                  "Not provided"}
              </p>
            </div>

            <p>
              <strong>Applied:</strong>{" "}
              {application.createdAt
                ? new Date(
                  application.createdAt
                ).toLocaleDateString("en-IN")
                : "N/A"}
            </p>

            <p>
              <strong>Current Status:</strong>{" "}
              {application.status || "Pending"}
            </p>

            <div className="application-status">

              <label>
                Update Application Status:
              </label>

              <select
                value={application.status || "Pending"}
                disabled={updatingId === application._id}
                onChange={(e) =>
                  updateStatus(
                    application._id,
                    e.target.value
                  )
                }
              >
                <option value="Pending">Pending</option>
                <option value="Reviewed">Reviewed</option>
                <option value="Shortlisted">
                  Shortlisted
                </option>
                <option value="Rejected">Rejected</option>
                <option value="Hired">Hired</option>
              </select>

              {updatingId === application._id && (
                <span> Updating...</span>
              )}

            </div>

          </div>
        ))
      )}

    </div>
  );
}

export default Applicants;
