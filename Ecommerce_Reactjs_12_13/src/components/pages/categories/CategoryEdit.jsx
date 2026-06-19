import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  getCategoryByIdAPI,
  updateCategoryAPI,
} from "../../services/categoryService";

const CategoryEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const response = await getCategoryByIdAPI(id);
        const category =
          response.data.categories || response.data.data || response.data;

        setFormData({
          name: category.name || "",
          slug: category.slug || "",
          description: category.description || "",
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load category");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategory();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      await updateCategoryAPI(id, formData);
      navigate("/admin/categories");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update category");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container-fluid py-5 text-center text-white">
        <div className="spinner-border" role="status"></div>
        <p className="text-secondary mt-3 mb-0">Loading category...</p>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <p className="text-uppercase text-secondary small fw-bold mb-1">
            Catalog
          </p>
          <h2 className="text-white mb-0">Edit Category</h2>
        </div>
        <Link to="/admin/categories" className="btn btn-secondary">
          <i className="bi bi-arrow-left me-2"></i>
          Back
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-4 admin-surface">
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Name</label>
            <input
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Slug</label>
            <input
              name="slug"
              className="form-control"
              value={formData.slug}
              onChange={handleChange}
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
              onChange={handleChange}
            ></textarea>
          </div>
        </div>
        <div className="d-flex justify-content-end mt-4">
          <button type="submit" className="btn btn-primary" disabled={isSaving}>
            {isSaving ? "Saving..." : "Update Category"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CategoryEdit;
