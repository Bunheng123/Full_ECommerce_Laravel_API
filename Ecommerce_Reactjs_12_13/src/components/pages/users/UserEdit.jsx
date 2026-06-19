import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getUserByIdAPI, updateUserAPI } from "../../services/userService";

const UserEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState("");
  const [isLoading, setLoading] = useState(true);
  const [isUpdating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await getUserByIdAPI(id);
        const userData =
          response.data.user || response.data.data || response.data;
        if (userData) {
          setName(userData.name || "");
          setEmail(userData.email || "");
          setCurrentImage(
            userData.image_Url ||
              userData.profile_photo_url ||
              userData.profile_photo_path ||
              userData.avatar ||
              userData.photo ||
              "",
          );
        }
        setError(null);
      } catch (err) {
        console.error("Error fetching user:", err);
        setError(
          err.response?.data?.message || "Failed to fetch user details.",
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setUpdating(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    if (password) {
      formData.append("password", password);
    }
    if (image) {
      formData.append("image", image);
    }

    try {
      await updateUserAPI(id, formData);
      setSuccess("User updated successfully.");
      setTimeout(() => {
        navigate("/admin/users");
      }, 1500);
    } catch (err) {
      console.error("Update user failed:", err);
      setError(
        err.response?.data?.message ||
          "Could not update user. Please try again.",
      );
    } finally {
      setUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container-fluid py-4 admin-page-shell">
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ minHeight: "200px" }}
        >
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-secondary ms-3 mb-0">Loading user details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <p className="text-uppercase text-secondary small fw-bold mb-1">
            Users
          </p>
          <h2 className="text-white mb-0">Edit User</h2>
        </div>
        <Link to="/admin/users" className="btn btn-secondary">
          <i className="bi bi-arrow-left me-2"></i>
          Back
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-card p-4 admin-surface"
        encType="multipart/form-data"
      >
        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">
              Password (Leave blank to keep current)
            </label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter new password"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Change Image</label>
            <input
              type="file"
              className="form-control"
              accept="image/*"
              onChange={(event) => setImage(event.target.files?.[0] || null)}
            />
            <div className="mt-2">
              {getImageUrl(currentImage) ? (
                <img
                  src={getImageUrl(currentImage)}
                  alt="Current Profile"
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: "50%",
                    background: "#444",
                    display: "inline-block",
                  }}
                />
              )}
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end mt-4">
          <button
            type="button"
            className="btn btn-secondary me-2"
            onClick={() => navigate("/admin/users")}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isUpdating}
          >
            {isUpdating ? "Updating..." : "Update User"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserEdit;
