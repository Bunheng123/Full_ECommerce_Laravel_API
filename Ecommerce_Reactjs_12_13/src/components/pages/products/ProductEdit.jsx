import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getCategoriesAPI } from "../../services/categoryService";
import {
  getAdminProductByIdAPI,
  updateProductAPI,
  deleteProductImageAPI,
} from "../../services/productService";
import { confirmAction, showSuccess } from "../../utils/swalAlert";

const ProductEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    category_id: "",
    name: "",
    slug: "",
    description: "",
    price: "",
    stock: "",
    status: "active",
    images: [],
  });
  const [categories, setCategories] = useState([]);
  const [currentImages, setCurrentImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);
  const [deletingImageId, setDeletingImageId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError("");
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          getAdminProductByIdAPI(id),
          getCategoriesAPI(),
        ]);
        const product = productResponse.data.product || productResponse.data;
        const categoryData =
          categoryResponse.data.categories ||
          categoryResponse.data.data ||
          categoryResponse.data;
        setCategories(Array.isArray(categoryData) ? categoryData : []);
        setCurrentImages(product.product_images || product.productImages || []);
        setFormData({
          category_id: product.category_id || "",
          name: product.name || "",
          slug: product.slug || "",
          description: product.description || "",
          price: product.price || "",
          stock: product.stock || "",
          status: product.status || "active",
          images: [],
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load product");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (event) => {
    const { name, value, files } = event.target;
    if (name === "images") {
      const fileArray = Array.from(files);
      setFormData((current) => ({ ...current, images: fileArray }));
      const previews = fileArray.map((file) => URL.createObjectURL(file));
      setNewImagePreviews(previews);
      return;
    }

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleDeleteImage = async (imageId) => {
    const shouldDelete = await confirmAction({
      title: "Delete image?",
      text: "This image will be permanently removed from the product.",
      confirmButtonText: "Yes, delete",
    });
    if (!shouldDelete) return;

    setDeletingImageId(imageId);
    try {
      await deleteProductImageAPI(id, imageId);
      setCurrentImages((prev) => prev.filter((img) => img.id !== imageId));
      await showSuccess({
        title: "Image deleted",
        text: "The product image has been removed.",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete image");
    } finally {
      setDeletingImageId(null);
    }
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
      await updateProductAPI(id, payload);
      navigate("/admin/products");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update product");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container-fluid py-5 text-center text-white">
        <div className="spinner-border" role="status"></div>
        <p className="text-secondary mt-3 mb-0">Loading product...</p>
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
          <h2 className="text-white mb-0">Edit Product</h2>
        </div>
        <Link to="/admin/products" className="btn btn-secondary">
          <i className="bi bi-arrow-left me-2"></i>
          Back
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-4 admin-surface">
        {error && <div className="alert alert-danger">{error}</div>}
        {currentImages.length > 0 && (
          <div className="mb-4">
            <label className="form-label fw-bold">
              Current Images ({currentImages.length})
            </label>
            <div className="d-flex flex-wrap gap-3">
              {currentImages.map((image) => (
                <div key={image.id} className="position-relative">
                  <img
                    src={image.image_url}
                    alt="Product"
                    className="rounded border border-secondary"
                    style={{
                      width: "100px",
                      height: "100px",
                      objectFit: "cover",
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm position-absolute top-0 end-0 p-0 d-flex align-items-center justify-content-center"
                    style={{
                      width: "22px",
                      height: "22px",
                      transform: "translate(40%, -40%)",
                      borderRadius: "50%",
                      fontSize: "11px",
                    }}
                    onClick={() => handleDeleteImage(image.id)}
                    disabled={deletingImageId === image.id}
                    title="Delete this image"
                  >
                    {deletingImageId === image.id ? (
                      <span
                        className="spinner-border spinner-border-sm"
                        style={{ width: "10px", height: "10px" }}
                      />
                    ) : (
                      <i className="bi bi-x"></i>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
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
          <div className="col-md-6">
            <label className="form-label">Category</label>
            <select
              name="category_id"
              className="form-select"
              value={formData.category_id}
              onChange={handleChange}
              required
            >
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
            <input
              name="price"
              type="number"
              step="0.01"
              min="0"
              className="form-control"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label">Stock</label>
            <input
              name="stock"
              type="number"
              min="0"
              className="form-control"
              value={formData.stock}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Status</label>
            <select
              name="status"
              className="form-select"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Add More Images</label>
            <input
              name="images"
              type="file"
              className="form-control"
              accept="image/*"
              multiple
              onChange={handleChange}
            />
            <p className="form-text text-secondary small mt-1">
              (existing images are kept)
            </p>
          </div>
          {newImagePreviews.length > 0 && (
            <div className="col-12">
              <label className="form-label text-secondary small">
                New images to upload ({newImagePreviews.length}):
              </label>
              <div className="d-flex flex-wrap gap-2">
                {newImagePreviews.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`New ${idx}`}
                    className="rounded border border-primary"
                    style={{
                      width: "80px",
                      height: "80px",
                      objectFit: "cover",
                    }}
                  />
                ))}
              </div>
            </div>
          )}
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
            {isSaving ? "Saving..." : "Update Product"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductEdit;
