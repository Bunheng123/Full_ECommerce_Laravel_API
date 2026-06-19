import { Link, Outlet, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { CartContext } from "../contexts/CartContext";
import { confirmLogout, showLogoutSuccess } from "../utils/logoutAlert";

const PublicLayout = () => {
  const { user, HandleLogout } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    const shouldLogout = await confirmLogout();
    if (!shouldLogout) return;

    await HandleLogout();
    await showLogoutSuccess();
    navigate("/");
  };

  const getImageUrl = (path) => {
    if (!path) return null;
    if (typeof path !== "string") return null;
    if (path.startsWith("http")) return path;
    const cleaned = path.replace(/^\/+/, "");
    const backend = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
    return `${backend}/${cleaned}`;
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Navigation Header */}
      <nav className="navbar navbar-expand-lg navbar-dark glass-nav sticky-top py-3">
        <div className="container">
          <Link
            className="navbar-brand fw-extrabold fs-3 d-flex align-items-center"
            to="/"
          >
            <i className="bi bi-lightning-charge-fill text-primary me-2"></i>
            <span className="text-gradient">ApexStore</span>
          </Link>

          <button
            className="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#publicNavbar"
            aria-controls="publicNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="publicNavbar">
            <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-2">
              <li className="nav-item">
                <Link className="nav-link" to="/">
                  Home
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/products">
                  Products
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/about">
                  About Us
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/contact">
                  Contact Us
                </Link>
              </li>
            </ul>

            <div className="d-flex align-items-center gap-4">
              {/* Shopping Cart Link */}
              <Link
                to="/cart"
                className="position-relative text-white fs-4 hover-opacity"
              >
                <i className="bi bi-bag"></i>
                {cartCount > 0 && (
                  <span className="badge-cart">{cartCount}</span>
                )}
              </Link>

              {/* User Authentication Menu */}
              {user ? (
                <div className="dropdown">
                  <a
                    className="d-flex align-items-center text-white text-decoration-none dropdown-toggle cursor-pointer"
                    id="userDropdown"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    {getImageUrl(
                      user.image_Url || user.profile_photo_url || user.avatar,
                    ) ? (
                      <img
                        src={getImageUrl(
                          user.image_Url ||
                            user.profile_photo_url ||
                            user.avatar,
                        )}
                        alt={user.name}
                        className="rounded-circle border border-primary border-2 me-2"
                        style={{
                          width: "35px",
                          height: "35px",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <div
                        className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white font-weight-bold me-2"
                        style={{ width: "35px", height: "35px" }}
                      >
                        {user.name ? user.name[0].toUpperCase() : "U"}
                      </div>
                    )}
                    <span className="d-none d-md-inline fw-semibold">
                      {user.name || "My Account"}
                    </span>
                  </a>
                  <ul
                    className="dropdown-menu dropdown-menu-end glass-card border border-light border-opacity-10 p-2 mt-2"
                    aria-labelledby="userDropdown"
                  >
                    <li className="px-3 py-2 text-white border-bottom border-light border-opacity-10 mb-1">
                      <div className="fw-bold">{user.name}</div>
                      <div className="text-secondary small">{user.email}</div>
                    </li>
                    <li>
                      <Link
                        className="dropdown-item text-white rounded hover-bg-primary-light py-2"
                        to="/profile"
                      >
                        <i className="bi bi-person-circle me-2"></i>My Profile
                      </Link>
                    </li>
                    {user.role === "admin" && (
                      <li>
                        <Link
                          className="dropdown-item text-white rounded hover-bg-primary-light py-2"
                          to="/admin"
                        >
                          <i className="bi bi-speedometer2 me-2"></i>Admin
                          Dashboard
                        </Link>
                      </li>
                    )}
                    <li>
                      <button
                        className="dropdown-item text-danger rounded py-2 mt-1"
                        onClick={handleLogout}
                      >
                        <i className="bi bi-box-arrow-right me-2"></i>Logout
                      </button>
                    </li>
                  </ul>
                </div>
              ) : (
                <div className="d-flex gap-2">
                  <Link
                    to="/login"
                    className="btn btn-outline-primary py-2 px-4"
                  >
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-primary py-2 px-4">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Body */}
      <main className="flex-grow-1">
        <Outlet />
      </main>

      {/* Page Footer */}
      <footer className="py-5 text-secondary">
        <div className="container">
          <div className="row gy-4 justify-content-between">
            <div className="col-md-4">
              <h5 className="text-white mb-3 d-flex align-items-center">
                <i className="bi bi-lightning-charge-fill text-primary me-2"></i>
                <span className="text-gradient fw-bold">ApexStore</span>
              </h5>
              <p className="small mb-0">
                Experience the next level of shopping with our handpicked
                collection of high-tech products and premium accessories.
              </p>
            </div>
            <div className="col-6 col-md-2">
              <h6 className="text-white mb-3 fw-bold">Shop</h6>
              <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
                <li>
                  <Link
                    to="/products"
                    className="text-secondary text-decoration-none hover-white"
                  >
                    All Products
                  </Link>
                </li>
                <li>
                  <Link
                    to="/cart"
                    className="text-secondary text-decoration-none hover-white"
                  >
                    Shopping Cart
                  </Link>
                </li>
              </ul>
            </div>
            <div className="col-6 col-md-2">
              <h6 className="text-white mb-3 fw-bold">Company</h6>
              <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
                <li>
                  <Link
                    to="/about"
                    className="text-secondary text-decoration-none hover-white"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="text-secondary text-decoration-none hover-white"
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>
            <div className="col-md-3">
              <h6 className="text-white mb-3 fw-bold">Support</h6>
              <p className="small mb-3">
                Questions? Reach out to our 24/7 technical support desk.
              </p>
              <div className="d-flex gap-3 fs-5">
                <a href="#" className="text-secondary hover-primary">
                  <i className="bi bi-twitter-x"></i>
                </a>
                <a href="#" className="text-secondary hover-primary">
                  <i className="bi bi-facebook"></i>
                </a>
                <a href="#" className="text-secondary hover-primary">
                  <i className="bi bi-instagram"></i>
                </a>
                <a href="#" className="text-secondary hover-primary">
                  <i className="bi bi-github"></i>
                </a>
              </div>
            </div>
          </div>
          <div className="row mt-5 pt-4 border-top border-light border-opacity-10 text-center text-md-start small">
            <div className="col-md-6">
              <p className="mb-0">
                &copy; {new Date().getFullYear()} ApexStore Inc. All rights
                reserved.
              </p>
            </div>
            <div className="col-md-6 text-md-end mt-2 mt-md-0">
              <a
                href="#"
                className="text-secondary text-decoration-none me-3 hover-white"
              >
                Privacy Policy
              </a>
              <a
                href="#"
                className="text-secondary text-decoration-none hover-white"
              >
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
