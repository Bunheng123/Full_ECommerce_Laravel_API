import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  deleteProductAPI,
  getAdminProductsAPI,
} from "../../services/productService";
import { confirmAction, showSuccess } from "../../utils/swalAlert";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchProducts = async () => {
    setError("");
    try {
      const response = await getAdminProductsAPI();
      const productData =
        response.data.products || response.data.data || response.data;
      setProducts(Array.isArray(productData) ? productData : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load products");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const loadProducts = async () => {
      await fetchProducts();
    };
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesStatus =
        statusFilter === "all" || (product.status || "active") === statusFilter;
      const matchesQuery =
        !normalizedQuery ||
        [product.name, product.slug, product.category?.name]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(normalizedQuery));
      return matchesStatus && matchesQuery;
    });
  }, [products, query, statusFilter]);

  const counts = useMemo(
    () => ({
      all: products.length,
      active: products.filter((p) => (p.status || "active") === "active")
        .length,
      inactive: products.filter((p) => p.status === "inactive").length,
    }),
    [products],
  );

  const getImageUrl = (product) => {
    const images = product.product_images || product.productImages || [];
    const image = Array.isArray(images) ? images[0] : null;
    return image?.image_url || null;
  };

  const handleDelete = async (id) => {
    const shouldDelete = await confirmAction({
      title: "Delete product?",
      text: "This product will be permanently removed from your catalog.",
      confirmButtonText: "Yes, delete",
    });
    if (!shouldDelete) return;

    try {
      await deleteProductAPI(id);
      setProducts((currentProducts) =>
        currentProducts.filter((product) => product.id !== id),
      );
      await showSuccess({
        title: "Product deleted",
        text: "The product has been removed.",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product");
    }
  };

  const STATUS_TABS = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "inactive", label: "Inactive" },
  ];

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="d-flex flex-column flex-lg-row justify-content-between gap-3 mb-4">
        <div>
          <p className="text-uppercase text-secondary small fw-bold mb-1">
            Catalog
          </p>
          <h2 className="text-white mb-0">Product Management</h2>
        </div>
        <div className="d-flex gap-2 align-items-center">
          <input
            type="search"
            className="form-control"
            placeholder="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            style={{ minWidth: 240 }}
          />
          <Link
            to="/admin/products/create"
            className="btn btn-primary d-inline-flex align-items-center gap-2"
          >
            <i className="bi bi-plus-lg"></i>
            Add Product
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="glass-card p-3 p-lg-4 admin-surface">
        {/* Status Filter Tabs */}
        <div className="d-flex gap-2 mb-4">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              className={`btn btn-sm ${statusFilter === tab.key ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
              <span
                className={`ms-2 badge ${
                  statusFilter === tab.key
                    ? "bg-white text-primary"
                    : "bg-secondary text-white"
                }`}
              >
                {counts[tab.key]}
              </span>
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="py-5 text-center">
            <div className="spinner-border text-light" role="status"></div>
            <p className="text-secondary mt-3 mb-0">Loading products...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div
            className="table-responsive"
            style={{ maxHeight: "60vh", overflowY: "auto" }}
          >
            <table className="table table-dark table-hover align-middle mb-0 admin-table">
              <thead
                style={{
                  position: "sticky",
                  top: 0,
                  zIndex: 1,
                  background: "#1a1f2e",
                }}
              >
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <div className="admin-thumb">
                          {getImageUrl(product) ? (
                            <img
                              src={getImageUrl(product)}
                              alt={product.name}
                            />
                          ) : (
                            <i className="bi bi-image text-secondary"></i>
                          )}
                        </div>
                        <div>
                          <div className="fw-bold text-white">
                            {product.name}
                          </div>
                          <div className="small text-secondary">
                            {product.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {product.category?.name || `#${product.category_id}`}
                    </td>
                    <td>${Number(product.price || 0).toFixed(2)}</td>
                    <td>{product.stock}</td>
                    <td>
                      <span
                        className={`badge ${product.status === "inactive" ? "text-bg-secondary" : "text-bg-success"}`}
                      >
                        {product.status || "active"}
                      </span>
                    </td>
                    <td className="text-end">
                      <Link
                        to={`/admin/products/${product.id}/edit`}
                        className="btn btn-sm btn-outline-primary me-2"
                      >
                        <i className="bi bi-pencil-square"></i>
                      </Link>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(product.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-5 text-center text-secondary">
            No products found.
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;
