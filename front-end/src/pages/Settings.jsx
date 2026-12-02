import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Settings() {
  const navigate = useNavigate();

  let currentUser = null;

  try {
    currentUser = JSON.parse(
      localStorage.getItem("user") || "null"
    );
  } catch {
    currentUser = null;
  }

  const userId = currentUser?.id || currentUser?._id || "guest";
  const storageKey = `jobvistaSettings_${userId}`;

  const defaultSettings = {
    emailNotifications: true,
    newApplicants: true,
    jobUpdates: false,
    marketingEmails: false,
  };

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  const [message, setMessage] = useState("");

  const handleToggle = (name) => {
    setSettings((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));

    setMessage("");
  };

  const handleSave = () => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(settings)
      );

      setMessage("Settings saved successfully!");
    } catch (error) {
      console.error("Settings save error:", error);
      setMessage("Unable to save settings.");
    }
  };

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  const notificationOptions = [
    {
      key: "emailNotifications",
      title: "Email Notifications",
      description: "Receive important updates through email.",
    },
    {
      key: "newApplicants",
      title: "New Applicants",
      description: "Get notified when candidates apply.",
    },
    {
      key: "jobUpdates",
      title: "Job Updates",
      description: "Receive updates about your job listings.",
    },
    {
      key: "marketingEmails",
      title: "Product Updates",
      description: "Receive JobVista news and announcements.",
    },
  ];

  const dashboardPath =
    currentUser?.role === "admin"
      ? "/admin-dashboard"
      : currentUser?.role === "recruiter"
        ? "/recruiter-dashboard"
        : "/seeker-dashboard";

  return (
    <main className="page">
      <div className="settings-page">
        <p className="section-label">ACCOUNT PREFERENCES</p>

        <h1>Settings</h1>

        <p className="settings-subtitle">
          Manage your JobVista preferences.
        </p>

        <section className="settings-card">
          <h2>Notifications</h2>

          <p>
            Choose which notifications you want to receive.
          </p>

          {notificationOptions.map((item) => (
            <div className="setting-row" key={item.key}>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings[item.key]}
                className={`setting-toggle ${settings[item.key] ? "enabled" : ""
                  }`}
                onClick={() => handleToggle(item.key)}
                aria-label={item.title}
              >
                <span />
              </button>
            </div>
          ))}

          {message && (
            <p role="status" aria-live="polite">
              {message}
            </p>
          )}

          <button
            type="button"
            className="primary-btn settings-save"
            onClick={handleSave}
          >
            Save Settings
          </button>
        </section>

        <section className="settings-card account-settings">
          <h2>Account Information</h2>

          <p>
            <strong>Name:</strong>{" "}
            {currentUser?.name || "Not available"}
          </p>

          <p>
            <strong>Email:</strong>{" "}
            {currentUser?.email || "Not available"}
          </p>

          <p>
            <strong>Account Type:</strong>{" "}
            {currentUser?.role || "Not available"}
          </p>

          <button
            type="button"
            onClick={() => navigate("/profile")}
          >
            Edit Profile
          </button>

          <button
            type="button"
            onClick={() => navigate(dashboardPath)}
          >
            Go to Dashboard
          </button>
        </section>

        <section className="settings-card account-settings">
          <h2>Security</h2>

          <p>
            Keep your account secure. Always logout when using a
            shared computer.
          </p>

          <button
            type="button"
            className="primary-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </section>
      </div>
    </main>
  );
}

export default Settings;
