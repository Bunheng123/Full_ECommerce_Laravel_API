import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProductsAPI } from "../../services/productService";
import { getCategoriesAPI } from "../../services/categoryService";
import { showSuccess } from "../../utils/swalAlert";

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const prodRes = await getProductsAPI();
        const catRes = await getCategoriesAPI();

        const prodData =
          prodRes.data.products || prodRes.data.data || prodRes.data;
        const catData =
          catRes.data.categories || catRes.data.data || catRes.data;

        setProducts(Array.isArray(prodData) ? prodData.slice(0, 4) : []);
        setCategories(Array.isArray(catData) ? catData.slice(0, 3) : []);
      } catch (err) {
        console.error("Error loading home page details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  const getImageUrl = (images) => {
    if (Array.isArray(images) && images.length > 0) {
      const path = images[0].image_url;
      if (path.startsWith("http")) return path;
      const backend =
        import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
      return `${backend}/${path.replace(/^\/+/, "")}`;
    }
    return null;
  };

  return (
    <div className="position-relative overflow-hidden">
      {/* Background Decorative Blob */}
      <div className="hero-glow-blob"></div>

      {/* Hero Section */}
      <section className="py-5 py-lg-6 my-lg-4">
        <div className="container">
          <div className="row align-items-center gy-5">
            <div className="col-lg-6 text-center text-lg-start">
              <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold mb-3">
                <i className="bi bi-stars me-1"></i> Launching Apex V2
              </span>
              <h1 className="display-3 fw-extrabold text-white mb-3 lh-sm">
                Next-Gen Tech <br />
                <span className="text-gradient">For Your Lifestyle.</span>
              </h1>
              <p
                className="lead text-secondary mb-4 pb-2"
                style={{ maxWidth: "520px" }}
              >
                Discover handpicked premium accessories, modern smart gadgets,
                and cutting-edge apparel designed to elevate your day-to-day.
              </p>
              <div className="d-flex flex-column flex-sm-row justify-content-center justify-content-lg-start gap-3">
                <Link
                  to="/products"
                  className="btn btn-primary btn-lg px-4 py-3"
                >
                  Shop All Products{" "}
                  <i className="bi bi-arrow-right-short ms-1 fs-5"></i>
                </Link>
                <Link
                  to="/about"
                  className="btn btn-secondary btn-lg px-4 py-3"
                >
                  Learn More
                </Link>
              </div>
            </div>
            <div className="col-lg-6 text-center">
              <div className="position-relative d-inline-block">
                <div
                  className="position-absolute bg-primary bg-opacity-20 rounded-circle filter-blur"
                  style={{
                    width: "400px",
                    height: "400px",
                    zIndex: -1,
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    filter: "blur(60px)",
                  }}
                ></div>
                <img
                  src="https://www.sammyfans.com/wp-content/uploads/2025/07/iphone-17-pro-concept-img-1000x576.jpg"
                  alt="Hero Product"
                  className="img-fluid rounded-4 shadow-lg border border-light border-opacity-10 glow-on-hover"
                  style={{
                    maxWidth: "85%",
                    height: "auto",
                    transform: "rotate(-4deg)",
                    transition: "all 0.5s ease",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits / Features Banner */}
      <section className="py-5 bg-dark bg-opacity-40 border-top border-bottom border-light border-opacity-10">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-md-3">
              <div className="p-3">
                <i className="bi bi-truck text-primary fs-1 mb-3"></i>
                <h6 className="text-white fw-bold mb-2">
                  Free Express Shipping
                </h6>
                <p className="small text-secondary mb-0">
                  On all domestic orders above $99
                </p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="p-3">
                <i className="bi bi-shield-check text-primary fs-1 mb-3"></i>
                <h6 className="text-white fw-bold mb-2">Secure Payments</h6>
                <p className="small text-secondary mb-0">
                  Fully encrypted checkout channels
                </p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="p-3">
                <i className="bi bi-arrow-counterclockwise text-primary fs-1 mb-3"></i>
                <h6 className="text-white fw-bold mb-2">30-Day Easy Returns</h6>
                <p className="small text-secondary mb-0">
                  No questions asked refund policy
                </p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="p-3">
                <i className="bi bi-headset text-primary fs-1 mb-3"></i>
                <h6 className="text-white fw-bold mb-2">24/7 Expert Support</h6>
                <p className="small text-secondary mb-0">
                  Speak directly with real professionals
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-5 py-lg-6">
        <div className="container">
          <div className="d-flex align-items-end justify-content-between mb-5">
            <div>
              <span className="text-primary fw-bold small text-uppercase tracking-wider">
                Curated List
              </span>
              <h2 className="text-white mb-0 mt-1">Featured Products</h2>
            </div>
            <Link
              to="/products"
              className="text-primary text-decoration-none fw-bold hover-opacity d-flex align-items-center"
            >
              View All <i className="bi bi-arrow-right ms-2"></i>
            </Link>
          </div>

          {loading ? (
            <div className="row g-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="col-md-3">
                  <div className="glass-card p-3 h-100">
                    <div className="skeleton skeleton-image rounded mb-3"></div>
                    <div className="skeleton skeleton-title mb-2"></div>
                    <div className="skeleton skeleton-text"></div>
                    <div
                      className="skeleton skeleton-text"
                      style={{ width: "40%" }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="row g-4">
              {products.map((product) => {
                const img = getImageUrl(product.product_images);
                return (
                  <div key={product.id} className="col-lg-3 col-md-6">
                    <div className="card glass-card h-100 d-flex flex-column overflow-hidden">
                      <div
                        className="position-relative bg-dark d-flex align-items-center justify-content-center"
                        style={{ height: "230px" }}
                      >
                        {img ? (
                          <img
                            src={img}
                            alt={product.name}
                            className="img-fluid"
                            style={{
                              maxHeight: "100%",
                              objectFit: "cover",
                              width: "100%",
                            }}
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
                          <h5 className="card-title text-white mb-2 line-clamp-1">
                            {product.name}
                          </h5>
                          <p className="card-text text-secondary small line-clamp-2 mb-3">
                            {product.description ||
                              "Premium accessory designed with extreme craftsmanship and design focus."}
                          </p>
                        </div>
                        <div className="d-flex align-items-center justify-content-between mt-auto pt-3 border-top border-light border-opacity-10">
                          <span className="fs-5 fw-bold text-white">
                            ${Number(product.price).toFixed(2)}
                          </span>
                          <Link
                            to={`/products/${product.id}`}
                            className="btn btn-sm btn-outline-primary px-3"
                          >
                            Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-5 glass-card border border-light border-opacity-10">
              <i className="bi bi-box-seam text-secondary display-3 mb-3 d-block"></i>
              <h5 className="text-white mb-2">No Products Seeded Yet</h5>
              <p
                className="text-secondary mb-4 small"
                style={{ maxWidth: "420px", margin: "0 auto" }}
              >
                The backend product inventory is currently empty. Please log in
                as an administrator to create products or run database seeders.
              </p>
              <Link to="/products" className="btn btn-primary btn-sm px-4">
                Explore Shop
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Featured Categories (Glass Cards) */}
      {categories.length > 0 && (
        <section className="py-5 bg-dark bg-opacity-20">
          <div className="container">
            <h2 className="text-white mb-4 text-center">Shop By Categories</h2>
            <div className="row g-4 justify-content-center">
              {categories.map((category) => (
                <div key={category.id} className="col-md-4">
                  <div
                    className="glass-card p-5 text-center d-flex flex-column align-items-center justify-content-center"
                    style={{ minHeight: "220px" }}
                  >
                    <div className="bg-primary bg-opacity-10 rounded-circle p-3 mb-3">
                      <i className="bi bi-tag-fill text-primary fs-3"></i>
                    </div>
                    <h4 className="text-white mb-2">{category.name}</h4>
                    <p className="text-secondary small mb-3">
                      {category.description || "Browse matching tech gear"}
                    </p>
                    <Link
                      to={`/products?category=${category.id}`}
                      className="btn btn-sm btn-outline-primary px-3"
                    >
                      Browse Store
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter Signup (Premium Glow Box) */}
      <section className="py-5 py-lg-6">
        <div className="container">
          <div
            className="glass-card p-5 border border-primary border-opacity-25 text-center position-relative overflow-hidden"
            style={{ borderRadius: "24px" }}
          >
            <div
              className="position-absolute bg-primary bg-opacity-10 rounded-circle"
              style={{
                width: "300px",
                height: "300px",
                zIndex: -1,
                right: "-10%",
                top: "-10%",
                filter: "blur(60px)",
              }}
            ></div>

            <i className="bi bi-envelope-paper-fill text-primary display-4 mb-3 d-inline-block"></i>
            <h2 className="text-white mb-2">Join the Apex Society</h2>
            <p
              className="text-secondary mx-auto mb-4"
              style={{ maxWidth: "480px" }}
            >
              Subscribe to receive updates on premium collection drops,
              exclusive member coupons, and technology news.
            </p>
            <form
              className="row g-2 justify-content-center"
              onSubmit={async (e) => {
                e.preventDefault();
                await showSuccess({
                  title: "Subscribed",
                  text: "Thanks for subscribing!",
                });
              }}
            >
              <div className="col-sm-5">
                <input
                  type="email"
                  className="form-control form-control-lg bg-dark border border-light border-opacity-10 text-white"
                  placeholder="Enter your email address"
                  required
                />
              </div>
              <div className="col-sm-auto">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg px-4 w-100"
                >
                  Subscribe
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
