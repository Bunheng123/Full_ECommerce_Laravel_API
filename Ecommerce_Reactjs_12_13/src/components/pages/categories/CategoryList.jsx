import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  deleteCategoryAPI,
  getAdminCategoriesAPI,
} from "../../services/categoryService";
import { confirmAction, showSuccess } from "../../utils/swalAlert";

const CategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getAdminCategoriesAPI();
        const categoryData =
          response.data.categories || response.data.data || response.data;
        setCategories(Array.isArray(categoryData) ? categoryData : []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load categories");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return categories;

    return categories.filter((category) =>
      [category.name, category.slug, category.description]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  }, [categories, query]);

  const handleDelete = async (id) => {
    const shouldDelete = await confirmAction({
      title: "Delete category?",
      text: "This category will be permanently removed.",
      confirmButtonText: "Yes, delete",
    });
    if (!shouldDelete) return;

    try {
      await deleteCategoryAPI(id);
      setCategories((currentCategories) =>
        currentCategories.filter((category) => category.id !== id),
      );
      await showSuccess({
        title: "Category deleted",
        text: "The category has been removed.",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete category");
    }
  };

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="d-flex flex-column flex-lg-row justify-content-between gap-3 mb-4">
        <div>
          <p className="text-uppercase text-secondary small fw-bold mb-1">
            Catalog
          </p>
          <h2 className="text-white mb-0">Category Management</h2>
        </div>
        <div className="d-flex gap-2 align-items-center">
          <input
            type="search"
            className="form-control"
            placeholder="Search categories"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            style={{ minWidth: 240 }}
          />
          <Link
            to="/admin/categories/create"
            className="btn btn-primary d-inline-flex align-items-center gap-2"
          >
            <i className="bi bi-plus-lg"></i>
            Add Category
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="glass-card p-3 p-lg-4 admin-surface">
        {isLoading ? (
          <div className="py-5 text-center">
            <div className="spinner-border text-light" role="status"></div>
            <p className="text-secondary mt-3 mb-0">Loading categories...</p>
          </div>
        ) : filteredCategories.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0 admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Description</th>
                  <th>Products</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td className="fw-bold text-white">{category.name}</td>
                    <td>{category.slug}</td>
                    <td>{category.description || "No description"}</td>
                    <td>{category.products?.length || 0}</td>
                    <td className="text-end">
                      <Link
                        to={`/admin/categories/${category.id}/edit`}
                        className="btn btn-sm btn-outline-primary me-2"
                      >
                        <i className="bi bi-pencil-square"></i>
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(category.id)}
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
            No categories found.
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryList;
