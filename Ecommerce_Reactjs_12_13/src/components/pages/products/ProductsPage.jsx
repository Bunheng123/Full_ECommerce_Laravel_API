import { useState, useEffect, useContext } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getProductsAPI } from "../../services/productService";
import { getCategoriesAPI } from "../../services/categoryService";
import { CartContext } from "../../contexts/CartContext";

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useContext(CartContext);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [priceRange, setPriceRange] = useState(1000);
  const [sortBy, setSortBy] = useState("default");

  // Success Notification for adding to cart
  const [addedItemName, setAddedItemName] = useState(null);

  useEffect(() => {
    const fetchShopData = async () => {
      try {
        const prodRes = await getProductsAPI();
        const catRes = await getCategoriesAPI();

        const prodData = prodRes.data.products || prodRes.data.data || prodRes.data;
        const catData = catRes.data.categories || catRes.data.data || catRes.data;

        setProducts(Array.isArray(prodData) ? prodData : []);
        setCategories(Array.isArray(catData) ? catData : []);

        // Pre-fill filters from query param
        const categoryQuery = searchParams.get("category");
        if (categoryQuery) {
          setSelectedCategory(categoryQuery);
        }
      } catch (err) {
        console.error("Error loading products:", err);
        setError("Failed to fetch products. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchShopData();
  }, [searchParams]);

  const getImageUrl = (images) => {
    if (Array.isArray(images) && images.length > 0) {
      const path = images[0].image_url;
      if (path.startsWith("http")) return path;
      const backend = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
      return `${backend}/${path.replace(/^\/+/, "")}`;
    }
    return null;
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    setAddedItemName(product.name);
    setTimeout(() => {
      setAddedItemName(null);
    }, 2500);
  };

  // Filter & Sort Logic
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory ? String(product.category_id) === String(selectedCategory) : true;
    const matchesPrice = Number(product.price) <= priceRange;
    return matchesSearch && matchesCategory && matchesPrice;
  }).sort((a, b) => {
    if (sortBy === "price-asc") {
      return Number(a.price) - Number(b.price);
    } else if (sortBy === "price-desc") {
      return Number(b.price) - Number(a.price);
    } else if (sortBy === "name-asc") {
      return a.name.localeCompare(b.name);
    } else if (sortBy === "name-desc") {
      return b.name.localeCompare(a.name);
    }
    return 0; // Default
  });

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setPriceRange(1000);
    setSortBy("default");
    setSearchParams({});
  };

  return (
    <div className="container py-5">
      {/* Toast Notification */}
      {addedItemName && (
        <div 
          className="position-fixed bottom-0 end-0 m-4 p-3 rounded shadow-lg glass-card border border-primary border-opacity-50 text-white d-flex align-items-center gap-2" 
          style={{ zIndex: 1050 }}
        >
          <i className="bi bi-check2-circle text-primary fs-4"></i>
          <span><strong>{addedItemName}</strong> added to cart!</span>
        </div>
      )}

      <div className="d-flex align-items-center justify-content-between mb-5">
        <div>
          <h1 className="text-white display-5 fw-extrabold mb-1">Apex Shop</h1>
          <p className="text-secondary mb-0">Browse our latest collection of premium high-end tech gear.</p>
        </div>
      </div>

      <div className="row g-4">
        {/* Filters Sidebar */}
        <div className="col-lg-3">
          <div className="glass-card p-4 border border-light border-opacity-10">
            <div className="d-flex align-items-center justify-content-between mb-4 border-bottom border-light border-opacity-10 pb-2">
              <h5 className="text-white fw-bold mb-0">Filters</h5>
              <button 
                className="btn btn-sm btn-link text-primary text-decoration-none fw-semibold p-0"
                onClick={clearFilters}
              >
                Clear All
              </button>
            </div>

            {/* Search Input */}
            <div className="mb-4">
              <label className="form-label text-secondary small fw-bold text-uppercase">Search</label>
              <div className="position-relative">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Type product name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <i className="bi bi-search position-absolute text-secondary" style={{ right: "12px", top: "50%", transform: "translateY(-50%)" }}></i>
              </div>
            </div>

            {/* Category Filter */}
            <div className="mb-4">
              <label className="form-label text-secondary small fw-bold text-uppercase">Category</label>
              <select 
                className="form-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div className="mb-4">
              <div className="d-flex justify-content-between mb-2">
                <label className="form-label text-secondary small fw-bold text-uppercase mb-0">Max Price</label>
                <span className="text-primary fw-bold">${priceRange}</span>
              </div>
              <input 
                type="range" 
                className="form-range" 
                min="0" 
                max="2000" 
                step="50"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
              />
              <div className="d-flex justify-content-between text-secondary small mt-1">
                <span>$0</span>
                <span>$2000</span>
              </div>
            </div>

            {/* Sort Filter */}
            <div>
              <label className="form-label text-secondary small fw-bold text-uppercase">Sort By</label>
              <select 
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Default sorting</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="col-lg-9">
          {loading ? (
            <div className="row g-4">
              {[1, 2, 3, 6].map((n) => (
                <div key={n} className="col-md-4">
                  <div className="glass-card p-3 h-100">
                    <div className="skeleton skeleton-image rounded mb-3"></div>
                    <div className="skeleton skeleton-title mb-2"></div>
                    <div className="skeleton skeleton-text"></div>
                    <div className="skeleton skeleton-text" style={{ width: "40%" }}></div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="alert alert-danger glass-card border border-danger border-opacity-35 text-center p-5">
              <i className="bi bi-exclamation-triangle-fill display-4 text-danger mb-3 d-block"></i>
              <h5>An Error Occurred</h5>
              <p className="text-secondary small mb-0">{error}</p>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="row g-4">
              {filteredProducts.map((product) => {
                const img = getImageUrl(product.product_images);
                return (
                  <div key={product.id} className="col-md-6 col-lg-4">
                    <div className="card glass-card h-100 d-flex flex-column overflow-hidden">
                      <div className="position-relative bg-dark d-flex align-items-center justify-content-center" style={{ height: "220px" }}>
                        {img ? (
                          <img 
                            src={img} 
                            alt={product.name} 
                            className="img-fluid"
                            style={{ maxHeight: "100%", objectFit: "cover", width: "100%" }}
                          />
                        ) : (
                          <i className="bi bi-image text-secondary display-1"></i>
                        )}
                        {product.stock <= 0 && (
                          <span className="position-absolute badge bg-danger m-3 top-0 start-0 px-3 py-2">
                            Sold Out
                          </span>
                        )}
                      </div>
                      <div className="card-body p-4 d-flex flex-column justify-content-between flex-grow-1">
                        <div>
                          <h5 className="card-title text-white mb-2 line-clamp-1">{product.name}</h5>
                          <p className="card-text text-secondary small line-clamp-2 mb-3">
                            {product.description || "High performance and elegantly built technology gear."}
                          </p>
                        </div>
                        <div className="d-flex align-items-center justify-content-between mt-auto pt-3 border-top border-light border-opacity-10">
                          <span className="fs-5 fw-bold text-white">${Number(product.price).toFixed(2)}</span>
                          <div className="d-flex gap-2">
                            <Link to={`/products/${product.id}`} className="btn btn-sm btn-secondary p-2 d-flex align-items-center">
                              <i className="bi bi-eye"></i>
                            </Link>
                            <button 
                              className="btn btn-sm btn-primary px-3 d-flex align-items-center gap-1"
                              disabled={product.stock <= 0}
                              onClick={() => handleAddToCart(product)}
                            >
                              <i className="bi bi-cart-plus"></i> Add
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-5 glass-card border border-light border-opacity-10">
              <i className="bi bi-search display-3 text-secondary mb-3 d-block"></i>
              <h5 className="text-white mb-2">No Matching Products</h5>
              <p className="text-secondary small mb-0 mx-auto" style={{ maxWidth: "320px" }}>
                Try relaxing your filter parameters, searching for a different keyword, or clearing the search.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
