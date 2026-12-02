import { useState } from "react";
import { useNavigate } from "react-router-dom";

function SearchBar() {

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  const navigate = useNavigate();

  const handleSearch = () => {

    const searchValue = search.trim();
    const locationValue = location.trim();

    const params = new URLSearchParams();

    if (searchValue !== "") {
      params.set("search", searchValue);
    }

    if (locationValue !== "") {
      params.set("location", locationValue);
    }

    if (params.toString() === "") {
      navigate("/jobs");
    } else {
      navigate(`/jobs?${params.toString()}`);
    }
  };

  return (
    <div className="search-box">

      {/* JOB SEARCH */}

      <div className="search-input">

        <span>🔍</span>

        <input
          type="text"
          placeholder="Job title, skills or company"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSearch();
            }
          }}
        />

      </div>


      {/* LOCATION */}

      <div className="location-input">

        <span>📍</span>

        <input
          type="text"
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSearch();
            }
          }}
        />

      </div>


      {/* SEARCH BUTTON */}

      <button onClick={handleSearch}>
        Search Jobs
      </button>

    </div>
  );
}

export default SearchBar;