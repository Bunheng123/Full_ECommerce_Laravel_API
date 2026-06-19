import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCategoriesAPI } from "../../services/categoryService";
import { createProductAPI } from "../../services/productService";

const initialForm = {
  category_id: "",
  name: "",
  slug: "",
  description: "",
  price: "",
  stock: "",
  status: "active",
  images: [],
};

const ProductCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getCategoriesAPI();
        const categoryData = response.data.categories || response.data.data || response.data;
        setCategories(Array.isArray(categoryData) ? categoryData : []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load categories");
      }
    };
    fetchCategories();
  }, []);

  const slugify = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const handleChange = (event) => {
    const { name, value, files } = event.target;
    if (name === "images") {
      setFormData((current) => ({ ...current, images: Array.from(files) }));
      return;
    }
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
      const payload = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (key !== "images") payload.append(key, value);
      });
      formData.images.forEach((image) => payload.append("images[]", image));
      await createProductAPI(payload);
      navigate("/admin/products");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create product");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <p className="text-uppercase text-secondary small fw-bold mb-1">Catalog</p>
          <h2 className="text-white mb-0">Create Product</h2>
        </div>
        <Link to="/admin/products" className="btn btn-secondary">
          <i className="bi bi-arrow-left me-2"></i>
          Back
        </Link>
      </div>

      <ProductForm
        categories={categories}
        error={error}
        formData={formData}
        isSaving={isSaving}
        onChange={handleChange}
        onSubmit={handleSubmit}
        submitLabel="Create Product"
      />
    </div>
  );
};

const ProductForm = ({ categories, error, formData, isSaving, onChange, onSubmit, submitLabel }) => (
  <form onSubmit={onSubmit} className="glass-card p-4 admin-surface">
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="row g-3">
      <div className="col-md-6">
        <label className="form-label">Name</label>
        <input name="name" className="form-control" value={formData.name} onChange={onChange} required />
      </div>
      <div className="col-md-6">
        <label className="form-label">Slug</label>
        <input name="slug" className="form-control" value={formData.slug} onChange={onChange} required />
      </div>
      <div className="col-md-6">
        <label className="form-label">Category</label>
        <select name="category_id" className="form-select" value={formData.category_id} onChange={onChange} required>
          <option value="">Choose category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="col-md-3">
        <label className="form-label">Price</label>
        <input name="price" type="number" step="0.01" min="0" className="form-control" value={formData.price} onChange={onChange} required />
      </div>
      <div className="col-md-3">
        <label className="form-label">Stock</label>
        <input name="stock" type="number" min="0" className="form-control" value={formData.stock} onChange={onChange} required />
      </div>
      <div className="col-md-6">
        <label className="form-label">Status</label>
        <select name="status" className="form-select" value={formData.status} onChange={onChange}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <div className="col-md-6">
        <label className="form-label">Images</label>
        <input name="images" type="file" className="form-control" accept="image/*" multiple onChange={onChange} />
      </div>
      <div className="col-12">
        <label className="form-label">Description</label>
        <textarea name="description" rows="5" className="form-control" value={formData.description} onChange={onChange}></textarea>
      </div>
    </div>
    <div className="d-flex justify-content-end mt-4">
      <button type="submit" className="btn btn-primary" disabled={isSaving}>
        {isSaving ? "Saving..." : submitLabel}
      </button>
    </div>
  </form>
);

export default ProductCreate;
