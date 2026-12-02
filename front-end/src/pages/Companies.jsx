import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API_BASE_URL from "../config/api";

function Companies() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/jobs`);

                if (!response.ok) {
                    throw new Error("Unable to load companies");
                }

                const data = await response.json();
                setJobs(Array.isArray(data) ? data : data.jobs || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, []);

    const companies = Object.values(
        jobs.reduce((result, job) => {
            const name = job.company?.trim();

            if (name) {
                if (!result[name.toLowerCase()]) {
                    result[name.toLowerCase()] = {
                        name,
                        location: job.location || "Location not specified",
                        count: 0
                    };
                }

                result[name.toLowerCase()].count++;
            }

            return result;
        }, {})
    );

    return (
        <div className="companies-page">
            <section className="companies-hero">
                <span>Explore Opportunities</span>
                <h1>Discover Great Companies</h1>
                <p>
                    Explore companies, discover opportunities and find the right
                    workplace for your career.
                </p>
            </section>

            <section className="companies-content">
                <div className="companies-heading">
                    <div>
                        <h2>Featured Companies</h2>
                        <p>Companies currently posting jobs on JobVista</p>
                    </div>

                    <span>{companies.length} Companies</span>
                </div>

                {loading && <p className="companies-message">Loading companies...</p>}

                {error && <p className="companies-error">{error}</p>}

                {!loading && !error && companies.length === 0 && (
                    <div className="companies-empty">
                        <h3>No companies available yet</h3>
                        <p>Companies will appear here when recruiters post jobs.</p>
                        <Link to="/jobs">Explore Jobs</Link>
                    </div>
                )}

                {!loading && companies.length > 0 && (
                    <div className="companies-grid">
                        {companies.map((company) => (
                            <div className="company-card" key={company.name}>
                                <div className="company-logo">
                                    {company.name.charAt(0).toUpperCase()}
                                </div>

                                <h3>{company.name}</h3>
                                <p className="company-location">
                                    📍 {company.location}
                                </p>

                                <p className="company-jobs">
                                    {company.count} Job{company.count > 1 ? "s" : ""} Available
                                </p>

                                <Link to="/jobs">View Jobs</Link>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Companies;
