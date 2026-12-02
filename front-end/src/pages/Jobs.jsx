import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import JobCard from "../components/JobCard";
import API_BASE_URL from "../config/api";

function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const location = searchParams.get("location") || "";

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedExperience, setSelectedExperience] = useState([]);
  const [sort, setSort] = useState("Relevance");

  // FETCH JOBS
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/jobs`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch jobs.");
        }

        const jobsList = Array.isArray(data)
          ? data
          : data.jobs || [];

        setJobs(jobsList);
      } catch (error) {
        console.error("Error fetching jobs:", error);
        setError(error.message || "Unable to load jobs.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  // JOB TYPE FILTER
  const handleTypeChange = (type) => {
    setSelectedTypes((previous) =>
      previous.includes(type)
        ? previous.filter((item) => item !== type)
        : [...previous, type]
    );
  };

  // EXPERIENCE FILTER
  const handleExperienceChange = (experience) => {
    setSelectedExperience((previous) =>
      previous.includes(experience)
        ? previous.filter((item) => item !== experience)
        : [...previous, experience]
    );
  };

  // FILTER JOBS
  let filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase().trim();
    const locationText = location.toLowerCase().trim();

    const title = (job.title || "").toLowerCase();
    const company = (job.company || "").toLowerCase();
    const jobLocation = (job.location || "").toLowerCase();

    const skills = Array.isArray(job.skills)
      ? job.skills
      : [];

    const searchMatch =
      !searchText ||
      title.includes(searchText) ||
      company.includes(searchText) ||
      skills.some((skill) =>
        String(skill).toLowerCase().includes(searchText)
      );

    const locationMatch =
      !locationText ||
      jobLocation.includes(locationText);

    const typeMatch =
      selectedTypes.length === 0 ||
      selectedTypes.includes(job.type);

    const experienceMatch =
      selectedExperience.length === 0 ||
      selectedExperience.includes(job.experience);

    return (
      searchMatch &&
      locationMatch &&
      typeMatch &&
      experienceMatch
    );
  });

  // SORTING
  if (sort === "Newest") {
    filteredJobs = [...filteredJobs].sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    );
  }

  if (sort === "Salary: High to Low") {
    filteredJobs = [...filteredJobs].sort((a, b) => {
      const salaryA = Number(
        String(a.salary || "").replace(/[^\d.]/g, "")
      ) || 0;

      const salaryB = Number(
        String(b.salary || "").replace(/[^\d.]/g, "")
      ) || 0;

      return salaryB - salaryA;
    });
  }

  // CLEAR FILTERS
  const clearFilters = () => {
    setSelectedTypes([]);
    setSelectedExperience([]);
    setSort("Relevance");
    setSearchParams({});
  };

  // LOADING
  if (loading) {
    return (
      <main className="page">
        <div className="page-heading">
          <p className="section-label">OPPORTUNITIES</p>
          <h1>Find Your Next Job</h1>
          <p>Loading jobs...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      {/* PAGE HEADING */}
      <div className="page-heading">
        <p className="section-label">OPPORTUNITIES</p>
        <h1>Find Your Next Job</h1>
        <p>
          Explore thousands of jobs from top companies.
        </p>
      </div>

      <div className="job-page">
        {/* FILTER SIDEBAR */}
        <aside className="filter-box">
          <h3>Filters</h3>
          <hr />

          {/* JOB TYPE */}
          <h4>Job Type</h4>

          <label>
            <input
              type="checkbox"
              checked={selectedTypes.includes("Full Time")}
              onChange={() => handleTypeChange("Full Time")}
            />
            Full Time
          </label>

          <label>
            <input
              type="checkbox"
              checked={selectedTypes.includes("Part Time")}
              onChange={() => handleTypeChange("Part Time")}
            />
            Part Time
          </label>

          <label>
            <input
              type="checkbox"
              checked={selectedTypes.includes("Internship")}
              onChange={() => handleTypeChange("Internship")}
            />
            Internship
          </label>

          {/* EXPERIENCE */}
          <h4>Experience</h4>

          <label>
            <input
              type="checkbox"
              checked={selectedExperience.includes("Fresher")}
              onChange={() => handleExperienceChange("Fresher")}
            />
            Fresher
          </label>

          <label>
            <input
              type="checkbox"
              checked={selectedExperience.includes("1-3 Years")}
              onChange={() => handleExperienceChange("1-3 Years")}
            />
            1-3 Years
          </label>

          <label>
            <input
              type="checkbox"
              checked={selectedExperience.includes("3-5 Years")}
              onChange={() => handleExperienceChange("3-5 Years")}
            />
            3-5 Years
          </label>

          <br />

          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </aside>

        {/* JOB LIST */}
        <section className="jobs-list">
          {/* TOP BAR */}
          <div className="jobs-top">
            <h3>{filteredJobs.length} Jobs Found</h3>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="Relevance">Relevance</option>
              <option value="Newest">Newest</option>
              <option value="Salary: High to Low">
                Salary: High to Low
              </option>
            </select>
          </div>

          {/* ACTIVE SEARCH */}
          {(search || location) && (
            <p>
              Showing results for:

              {search && (
                <>
                  {" "}
                  <strong>{search}</strong>
                </>
              )}

              {location && (
                <>
                  {" "}in{" "}
                  <strong>{location}</strong>
                </>
              )}
            </p>
          )}

          {/* ERROR */}
          {error && (
            <div role="alert">
              <h3>Unable to load jobs</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Retry
              </button>
            </div>
          )}

          {/* JOB CARDS */}
          {!error && filteredJobs.length > 0 ? (
            filteredJobs.map((job) => (
              <JobCard
                key={job._id}
                job={{
                  ...job,
                  id: job._id,
                  logo: job.company
                    ? job.company.charAt(0).toUpperCase()
                    : "J",
                  minSalary:
                    Number(
                      String(job.salary || "").replace(/[^\d.]/g, "")
                    ) || 0,
                }}
              />
            ))
          ) : (
            !error && (
              <div>
                <h3>No jobs found</h3>
                <p>
                  Try changing your search or filters.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              </div>
            )
          )}
        </section>
      </div>
    </main>
  );
}

export default Jobs;
