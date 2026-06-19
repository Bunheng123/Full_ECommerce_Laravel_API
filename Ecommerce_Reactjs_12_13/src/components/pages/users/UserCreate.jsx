import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createUserAPI } from "../../services/userService";

const UserCreate = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState(null);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("password", password);
    if (image) {
      formData.append("image", image);
    }

    try {
      const response = await createUserAPI(formData);
      setSuccess(response.data?.message || "User created successfully.");
      setName("");
      setEmail("");
      setPassword("");
      setImage(null);
      navigate("/admin/users");
    } catch (err) {
      console.error("Create user failed:", err);
      setError(
        err.response?.data?.message ||
          "Could not create user. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <p className="text-uppercase text-secondary small fw-bold mb-1">
            Users
          </p>
          <h2 className="text-white mb-0">Create User</h2>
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
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Image</label>
            <input
              type="file"
              className="form-control"
              accept="image/*"
              onChange={(event) => setImage(event.target.files?.[0] || null)}
            />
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
            disabled={isLoading}
          >
            {isLoading ? "Creating..." : "Create User"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserCreate;
