import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createCategoryAPI } from "../../services/categoryService";

const initialForm = {
  name: "",
  slug: "",
  description: "",
};

const CategoryCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialForm);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const slugify = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
      ...(name === "name" ? { slug: slugify(value) } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      await createCategoryAPI(formData);
      navigate("/admin/categories");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create category");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <p className="text-uppercase text-secondary small fw-bold mb-1">
            Catalog
          </p>
          <h2 className="text-white mb-0">Create Category</h2>
        </div>
        <Link to="/admin/categories" className="btn btn-secondary">
          <i className="bi bi-arrow-left me-2"></i>
          Back
        </Link>
      </div>

      <CategoryForm
        error={error}
        formData={formData}
        isSaving={isSaving}
        onChange={handleChange}
        onSubmit={handleSubmit}
        submitLabel="Create Category"
      />
    </div>
  );
};

const CategoryForm = ({
  error,
  formData,
  isSaving,
  onChange,
  onSubmit,
  submitLabel,
}) => (
  <form onSubmit={onSubmit} className="glass-card p-4 admin-surface">
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="row g-3">
      <div className="col-md-6">
        <label className="form-label">Name</label>
        <input
          name="name"
          className="form-control"
          value={formData.name}
          onChange={onChange}
          required
        />
      </div>
      <div className="col-md-6">
        <label className="form-label">Slug</label>
        <input
          name="slug"
          className="form-control"
          value={formData.slug}
          onChange={onChange}
          required
        />
      </div>
      <div className="col-12">
        <label className="form-label">Description</label>
        <textarea
          name="description"
          rows="5"
          className="form-control"
          value={formData.description}
          onChange={onChange}
        ></textarea>
      </div>
    </div>
    <div className="d-flex justify-content-end mt-4">
      <button type="submit" className="btn btn-primary" disabled={isSaving}>
        {isSaving ? "Saving..." : submitLabel}
      </button>
    </div>
  </form>
);

export default CategoryCreate;
