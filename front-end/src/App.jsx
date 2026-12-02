import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetail";
import Login from "./pages/Login";
import Signup from "./pages/signup";
import JobSeekerDashboard from "./pages/jobSeekerDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import PostJob from "./pages/PostJob";
import Application from "./pages/Application";
import ManageJobs from "./pages/ManageJobs";
import Applicants from "./pages/Applicants";
import CompanyProfile from "./pages/CompanyProfile";
import Settings from "./pages/Settings.jsx";
import EditJob from "./pages/EditJob";
import SavedJobs from "./pages/SavedJobs";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import Companies from "./pages/Companies";
import Resources from "./pages/Resources";

// Protected Route
function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "admin") {
      return <Navigate to="/admin-dashboard" replace />;
    }

    if (user.role === "recruiter") {
      return <Navigate to="/recruiter-dashboard" replace />;
    }

    return <Navigate to="/seeker-dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />

        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Job Seeker Routes */}
        <Route
          path="/seeker-dashboard"
          element={
            <ProtectedRoute allowedRoles={["jobseeker"]}>
              <JobSeekerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/apply"
          element={
            <ProtectedRoute allowedRoles={["jobseeker"]}>
              <Application />
            </ProtectedRoute>
          }
        />

        <Route
          path="/saved-jobs"
          element={
            <ProtectedRoute allowedRoles={["jobseeker"]}>
              <SavedJobs />
            </ProtectedRoute>
          }
        />

        {/* Recruiter Routes */}
        <Route
          path="/recruiter-dashboard"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <RecruiterDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/post-job"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <PostJob />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-jobs"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <ManageJobs />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recruiter-applicants"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <Applicants />
            </ProtectedRoute>
          }
        />

        {/* Compatibility route */}
        <Route
          path="/applicants"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <Applicants />
            </ProtectedRoute>
          }
        />

        <Route
          path="/company-profile"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <CompanyProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-job/:id"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <EditJob />
            </ProtectedRoute>
          }
        />

        {/* Common Protected Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* Admin Route */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Unknown URL */}
        <Route path="*" element={<Navigate to="/" replace />} />

        <Route path="/companies" element={<Companies />} />
        <Route path="/resources" element={<Resources />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;
