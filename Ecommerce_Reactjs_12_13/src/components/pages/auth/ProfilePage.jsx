import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { api } from "../../api/axios";

const ProfilePage = () => {
  const { user, UpdateUser } = useAuth();
  const [formData, setFormData] = useState(() => ({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    avatar: null,
  }));
  const [statusMsg, setStatusMsg] = useState("");

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "avatar") {
      setFormData((prev) => ({ ...prev, avatar: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("email", formData.email);
      if (formData.password) payload.append("password", formData.password);
      if (formData.avatar) payload.append("image", formData.avatar);
      payload.append("_method", "PUT");

      const response = await api.post(`user/profile/${user.id}`, payload);
      const updatedUser = response.data.user || response.data.data || response.data;
      UpdateUser(updatedUser);
      setStatusMsg("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      setStatusMsg(err.response?.data?.message || err.message || "Failed to update profile");
    }
  };

  return (
    <div className="container py-5">
      <div className="glass-card p-4 p-md-5 mx-auto" style={{ maxWidth: 720 }}>
        <h1 className="text-white mb-4">Edit Profile</h1>
        {statusMsg && <p className="alert alert-info">{statusMsg}</p>}
        <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="password">Password (leave blank to keep current)</label>
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            className="form-control"
          />
        </div>
        <div className="mb-4">
          <label className="form-label" htmlFor="avatar">Avatar</label>
          <input
            id="avatar"
            name="avatar"
            type="file"
            accept="image/*"
            onChange={handleChange}
            className="form-control"
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary w-100"
        >
          Save Changes
        </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
