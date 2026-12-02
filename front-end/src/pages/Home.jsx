import { useEffect, useState } from "react";
import SearchBar from "../components/SearchBar";
import JobCard from "../components/JobCard";
import API_BASE_URL from "../config/api";

function Home() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // MongoDB se jobs fetch karna
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/api/jobs`);

        if (!response.ok) {
          throw new Error("Failed to fetch jobs");
        }

        const data = await response.json();

        // API se jobs array milne par hi state update hogi
        setJobs(Array.isArray(data) ? data : data.jobs || []);
      } catch (error) {
        console.error("Failed to fetch jobs:", error);
        setError("Jobs load nahi ho payi. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  return (
    <main>
      {/* HERO */}
      <section className="hero">
        <img
          src="/src/assets/hero-image.jpg"
          className="hero-image"
          alt="JobVista career opportunities"
        />

        <div className="hero-overlay"></div>

        <div className="hero-content">
          <p className="hero-small">
            🚀 Find your next opportunity
          </p>

          <h1>
            Your Dream Job
            <br />
            Is Just a <span>Click Away</span>
          </h1>

          <p className="hero-description">
            Discover opportunities, build your career,
            and grow with the right team.
          </p>

          <SearchBar />

          <div className="popular-search">
            <span>Popular:</span>
            <button>Frontend Developer</button>
            <button>Full Stack Developer</button>
            <button>Data Scientist</button>
            <button>UI/UX Designer</button>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats">
        <div>
          <h2>50K+</h2>
          <p>Active Jobs</p>
        </div>

        <div>
          <h2>5K+</h2>
          <p>Top Companies</p>
        </div>

        <div>
          <h2>1M+</h2>
          <p>Happy Candidates</p>
        </div>

        <div>
          <h2>98%</h2>
          <p>Success Rate</p>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <div className="section-heading">
          <div>
            <p className="section-label">EXPLORE</p>
            <h2>Popular Job Categories</h2>
          </div>

          <p>
            Find opportunities according to your skills.
          </p>
        </div>

        <div className="category-grid">
          <div className="category-card">
            <span>💻</span>
            <h3>Software Development</h3>
            <p>12,450 Jobs</p>
          </div>

          <div className="category-card">
            <span>📊</span>
            <h3>Data Science</h3>
            <p>8,320 Jobs</p>
          </div>

          <div className="category-card">
            <span>🎨</span>
            <h3>Design</h3>
            <p>5,210 Jobs</p>
          </div>

          <div className="category-card">
            <span>📱</span>
            <h3>Marketing</h3>
            <p>4,890 Jobs</p>
          </div>

          <div className="category-card">
            <span>💰</span>
            <h3>Finance</h3>
            <p>3,650 Jobs</p>
          </div>
        </div>
      </section>

      {/* FEATURED JOBS */}
      <section className="section jobs-section">
        <div className="section-heading">
          <div>
            <p className="section-label">OPPORTUNITIES</p>
            <h2>Featured Jobs</h2>
          </div>

          <a href="/jobs">View All Jobs →</a>
        </div>

        <div className="jobs-container">
          {loading && <p>Loading jobs...</p>}

          {!loading && error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          {!loading && !error && jobs.length === 0 && (
            <p>No jobs available right now.</p>
          )}

          {!loading &&
            !error &&
            jobs.slice(0, 3).map((job) => (
              <JobCard
                key={job._id}
                job={{
                  ...job,
                  id: job._id,
                  logo: job.company
                    ? job.company.charAt(0).toUpperCase()
                    : "J"
                }}
              />
            ))}
        </div>
      </section>

      {/* COMPANIES */}
      <section className="companies-section" id="companies">
        <p className="section-label">TRUSTED COMPANIES</p>
        <h2>Top Companies Hiring</h2>

        <div className="company-grid">
          <div>Google</div>
          <div>Microsoft</div>
          <div>Amazon</div>
          <div>TCS</div>
          <div>Infosys</div>
          <div>Adobe</div>
        </div>
      </section>

      {/* WHY US */}
      <section className="section">
        <div className="center-heading">
          <p className="section-label">WHY JOBVISTA</p>
          <h2>More Than Just A Job Portal</h2>
          <p>
            Everything you need to build a successful career.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <span>⭐</span>
            <h3>Smart Job Matching</h3>
            <p>
              Discover jobs according to your skills
              and career goals.
            </p>
          </div>

          <div className="feature-card">
            <span>📄</span>
            <h3>Resume Analyzer</h3>
            <p>
              Improve your resume and increase
              your chances of getting hired.
            </p>
          </div>

          <div className="feature-card">
            <span>🛡️</span>
            <h3>Verified Companies</h3>
            <p>
              Find opportunities from trusted companies.
            </p>
          </div>

          <div className="feature-card">
            <span>📈</span>
            <h3>Career Growth</h3>
            <p>
              Learn new skills and grow professionally.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <h2>Ready To Find Your Dream Job?</h2>

        <p>
          Start exploring thousands of opportunities today.
        </p>

        <a href="/jobs">Explore Jobs →</a>
      </section>
    </main>
  );
}

export default Home;
