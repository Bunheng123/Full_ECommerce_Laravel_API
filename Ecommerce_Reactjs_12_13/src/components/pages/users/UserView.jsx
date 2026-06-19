import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getUserByIdAPI, deleteUserAPI } from "../../services/userService";
import { useAuth } from "../../hooks/useAuth";
import { confirmAction, showSuccess } from "../../utils/swalAlert";

const UserView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await getUserByIdAPI(id);
        console.log("User Response:", response);
        const userData =
          response.data.user || response.data.data || response.data;
        setUser(userData);
        setError(null);
      } catch (error) {
        console.error("Error fetching user:", error);
        setError(
          error.response?.data?.message || "Failed to fetch user details",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  const getImageUrl = (path) => {
    if (!path) return null;
    if (typeof path !== "string") return null;
    if (path.startsWith("http")) return path;
    const cleaned = path.replace(/^\/+/, "");
    const backend = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
    return `${backend}/${cleaned}`;
  };

  const handleDelete = async () => {
    if (Number(currentUser?.id) === Number(id)) {
      setError("You cannot delete your own account");
      return;
    }

    const shouldDelete = await confirmAction({
      title: "Delete user?",
      text: "This user account will be permanently removed.",
      confirmButtonText: "Yes, delete",
    });
    if (!shouldDelete) return;

    try {
      await deleteUserAPI(id);
      await showSuccess({
        title: "User deleted",
        text: "The user account has been removed.",
      });
      navigate("/admin/users");
    } catch (err) {
      console.error("Delete failed:", err);
      setError(err.response?.data?.message || "Failed to delete user");
    }
  };

  if (loading) {
    return (
      <div className="container-fluid py-4 admin-page-shell">
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ minHeight: "200px" }}
        >
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-secondary ms-3 mb-0">Loading user profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid py-4 admin-page-shell">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-fluid py-4 admin-page-shell">
        <p className="text-secondary">User not found.</p>
      </div>
    );
  }

  const avatar =
    user.image_Url ||
    user.profile_photo_url ||
    user.profile_photo_path ||
    user.avatar ||
    user.photo;
  const avatarSrc = getImageUrl(avatar);

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <p className="text-uppercase text-secondary small fw-bold mb-1">
            Users
          </p>
          <h2 className="text-white mb-0">{user.name}'s Profile</h2>
        </div>
        <Link to="/admin/users" className="btn btn-secondary">
          <i className="bi bi-arrow-left me-2"></i>
          Back
        </Link>
      </div>

      <div className="glass-card p-4 admin-surface">
        {error && <div className="alert alert-danger">{error}</div>}

        <div className="d-flex align-items-center mb-4">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={user.name}
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: "#444",
              }}
            />
          )}
          <div className="ms-3">
            <h5 className="text-white mb-0">{user.name}</h5>
            <span className="badge bg-primary">{user.role}</span>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label text-secondary small text-uppercase fw-bold">
              ID
            </label>
            <p className="text-white mb-0">{user.id}</p>
          </div>

          <div className="col-md-6">
            <label className="form-label text-secondary small text-uppercase fw-bold">
              Email
            </label>
            <p className="text-white mb-0">{user.email}</p>
          </div>

          {user.phone && (
            <div className="col-md-6">
              <label className="form-label text-secondary small text-uppercase fw-bold">
                Phone
              </label>
              <p className="text-white mb-0">{user.phone}</p>
            </div>
          )}

          {user.address && (
            <div className="col-md-6">
              <label className="form-label text-secondary small text-uppercase fw-bold">
                Address
              </label>
              <p className="text-white mb-0">{user.address}</p>
            </div>
          )}

          {user.created_at && (
            <div className="col-md-6">
              <label className="form-label text-secondary small text-uppercase fw-bold">
                Created At
              </label>
              <p className="text-white mb-0">
                {new Date(user.created_at).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>

        <div className="d-flex justify-content-end mt-4">
          <button
            className="btn btn-secondary me-2"
            onClick={() => navigate("/admin/users")}
          >
            Back to Users List
          </button>
          <button
            className="btn btn-primary me-2"
            onClick={() => navigate(`/admin/users/${id}/edit`)}
          >
            Edit User
          </button>
          <button
            className="btn btn-danger"
            disabled={Number(currentUser?.id) === Number(id)}
            onClick={() => handleDelete()}
            title={
              Number(currentUser?.id) === Number(id)
                ? "You cannot delete your own account"
                : "Delete user"
            }
          >
            Delete User
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserView;
