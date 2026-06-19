import React from "react";
import { Link } from "react-router-dom";

const AdminNavbar = ({
  pageTitle,
  userName,
  userEmail,
  userImage,
  userId,
  onLogout,
}) => {
  const getImageUrl = (path) => {
    if (!path) return null;
    if (typeof path !== "string") return null;
    if (path.startsWith("http")) return path;
    const cleaned = path.replace(/^\/+/, "");
    const backend = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
    return `${backend}/${cleaned}`;
  };

  return (
    <nav className="navbar admin-navbar px-4 py-3">
      <div className="d-flex align-items-center gap-3">
        <span className="navbar-brand fw-bold d-flex align-items-center gap-2 mb-0 text-white">
          <i className="bi bi-speedometer2 text-gradient"></i>
          <span>Admin Control</span>
        </span>
        <span className="admin-page-title text-secondary small">
          {pageTitle}
        </span>
      </div>

      <div className="ms-auto d-flex align-items-center gap-3">
        {/* Profile Dropdown */}
        <div className="dropdown">
          <button
            className="btn btn-link p-0 d-flex align-items-center gap-2 text-white text-decoration-none dropdown-toggle"
            type="button"
            id="adminProfileDropdown"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {userImage && getImageUrl(userImage) ? (
              <img
                src={getImageUrl(userImage)}
                alt={userName}
                className="rounded-circle border border-primary"
                style={{ width: "32px", height: "32px", objectFit: "cover" }}
              />
            ) : (
              <div
                className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white fw-bold"
                style={{ width: "32px", height: "32px", fontSize: "12px" }}
              >
                {userName ? userName[0].toUpperCase() : "A"}
              </div>
            )}
            <span className="text-secondary small d-flex align-items-center gap-1">
              <i className="bi bi-person-circle"></i>
              {userName}
            </span>
          </button>

          <div
            className="dropdown-menu dropdown-menu-end glass-card border border-light border-opacity-10 p-2 mt-2"
            aria-labelledby="adminProfileDropdown"
          >
            <div className="px-3 py-2 text-white border-bottom border-light border-opacity-10 mb-1">
              <div className="fw-bold">{userName}</div>
              <div className="text-secondary small">{userEmail}</div>
            </div>
            <div>
              <Link
                className="dropdown-item text-white rounded hover-bg-primary-light py-2"
                to="/admin/profile"
              >
                <i className="bi bi-person-circle me-2"></i>View Profile
              </Link>
            </div>
            <div>
              <button
                onClick={onLogout}
                className="dropdown-item text-danger rounded py-2 w-100 border-0 bg-transparent text-start"
              >
                <i className="bi bi-box-arrow-right me-2"></i>Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;
