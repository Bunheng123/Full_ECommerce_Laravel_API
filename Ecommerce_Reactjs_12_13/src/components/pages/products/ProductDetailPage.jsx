import { useState, useEffect, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  getProductByIdAPI,
  getProductsAPI,
} from "../../services/productService";
import { CartContext } from "../../contexts/CartContext";

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Gallery Active Image
  const [activeImage, setActiveImage] = useState(null);
  const [qty, setQty] = useState(1);

  // Success Notification for adding to cart
  const [addedItemName, setAddedItemName] = useState(null);

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getProductByIdAPI(id);
        const prodData = res.data.product || res.data.data || res.data;
        if (prodData) {
          setProduct(prodData);
          setQty(1);

          // Get images and set the active main image
          const imgs = prodData.product_images || prodData.productImages || [];
          if (imgs.length > 0) {
            setActiveImage(imgs[0].image_url);
          } else {
            setActiveImage(null);
          }

          // Fetch related products (same category)
          try {
            const allRes = await getProductsAPI();
            const allProds =
              allRes.data.products || allRes.data.data || allRes.data;
            if (Array.isArray(allProds)) {
              const filtered = allProds
                .filter(
                  (p) =>
                    p.category_id === prodData.category_id &&
                    p.id !== prodData.id,
                )
                .slice(0, 4);
              setRelatedProducts(filtered);
            }
          } catch (err) {
            console.error("Error fetching related products:", err);
          }
        } else {
          setError("Product details not found.");
        }
      } catch (err) {
        console.error("Error fetching product detail:", err);
        setError(
          err.response?.data?.message || "Failed to fetch product details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [id]);

  const getImageUrl = (path) => {
    if (!path) return null;
    if (typeof path !== "string") return null;
    if (path.startsWith("http")) return path;
    const backend = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
    return `${backend}/${path.replace(/^\/+/, "")}`;
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, qty);
    setAddedItemName(`${qty}x ${product.name}`);
    setTimeout(() => {
      setAddedItemName(null);
    }, 2500);
  };

  if (loading) {
    return (
      <div className="container py-5 text-center my-5">
        <div
          className="spinner-border text-primary mb-3"
          role="status"
          style={{ width: "3rem", height: "3rem" }}
        >
          <span className="visually-hidden">Loading...</span>
        </div>
        <h5 className="text-secondary">Parsing product configuration...</h5>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container py-5 text-center my-5">
        <div
          className="glass-card p-5 border border-danger border-opacity-25"
          style={{ maxWidth: "540px", margin: "0 auto" }}
        >
          <i className="bi bi-exclamation-triangle-fill display-3 text-danger mb-3 d-block"></i>
          <h4 className="text-white mb-2">Product Not Found</h4>
          <p className="text-secondary small mb-4">
            {error ||
              "The product you requested does not exist or has been deleted."}
          </p>
          <button
            className="btn btn-primary btn-sm px-4"
            onClick={() => navigate("/products")}
          >
            Back to Shop
          </button>
        </div>
      </div>
    );
  }

  const images = product.product_images || product.productImages || [];

  return (
    <div className="container py-5">
      {/* Toast Notification */}
      {addedItemName && (
        <div
          className="position-fixed bottom-0 end-0 m-4 p-3 rounded shadow-lg glass-card border border-primary border-opacity-50 text-white d-flex align-items-center gap-2"
          style={{ zIndex: 1050 }}
        >
          <i className="bi bi-check2-circle text-primary fs-4"></i>
          <span>
            <strong>{addedItemName}</strong> added to cart!
          </span>
        </div>
      )}

      {/* Back button */}
      <Link to="/products" className="btn btn-secondary btn-sm mb-4">
        <i className="bi bi-chevron-left"></i> Back to Shop
      </Link>

      <div className="row g-5">
        {/* Gallery Image Display */}
        <div className="col-lg-6">
          <div
            className="glass-card p-4 text-center overflow-hidden mb-3"
            style={{
              height: "420px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {activeImage ? (
              <img
                src={getImageUrl(activeImage)}
                alt={product.name}
                className="img-fluid rounded"
                style={{
                  maxHeight: "100%",
                  maxWidth: "100%",
                  objectFit: "contain",
                }}
              />
            ) : (
              <i className="bi bi-image text-secondary display-1"></i>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="row g-2 justify-content-center">
              {images.map((img, idx) => (
                <div key={img.id || idx} className="col-auto">
                  <button
                    onClick={() => setActiveImage(img.image_url)}
                    className={`btn p-0 glass-card rounded overflow-hidden border-2 ${activeImage === img.image_url ? "border-primary" : "border-transparent"}`}
                    style={{
                      width: "70px",
                      height: "70px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <img
                      src={getImageUrl(img.image_url)}
                      alt={`Thumbnail ${idx}`}
                      className="img-fluid"
                      style={{ maxHeight: "100%", objectFit: "cover" }}
                    />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Details info */}
        <div className="col-lg-6">
          <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold mb-3 small">
            ID: #{product.id}
          </span>
          <h1 className="text-white display-5 fw-extrabold mb-2">
            {product.name}
          </h1>

          {/* Stars / Ratings placeholder */}
          <div className="d-flex align-items-center gap-2 mb-3">
            <div className="text-accent fs-6">
              <i className="bi bi-star-fill text-warning me-1"></i>
              <i className="bi bi-star-fill text-warning me-1"></i>
              <i className="bi bi-star-fill text-warning me-1"></i>
              <i className="bi bi-star-fill text-warning me-1"></i>
              <i className="bi bi-star-half text-warning me-1"></i>
            </div>
            <span className="text-secondary small">(4.5 / 5.0 Rating)</span>
          </div>

          <div className="mb-4">
            <span className="display-5 text-gradient fw-extrabold">
              ${Number(product.price).toFixed(2)}
            </span>
          </div>

          <p
            className="text-secondary mb-4 pb-2 lead"
            style={{ fontSize: "1.05rem" }}
          >
            {product.description ||
              "Designed to the absolute highest specifications. Combining durability, futuristic lines, and advanced ergonomics, this makes for the perfect addition to your high-performance workflow."}
          </p>

          <div className="row g-3 align-items-center mb-4 border-top border-bottom border-light border-opacity-10 py-3">
            <div className="col-6">
              <div className="small text-secondary fw-semibold">
                Inventory Status
              </div>
              <div className="mt-1">
                {product.stock > 0 ? (
                  <span className="text-secondary fw-bold">
                    <i className="bi bi-check-circle-fill text-success me-1"></i>{" "}
                    In Stock ({product.stock} units)
                  </span>
                ) : (
                  <span className="text-danger fw-bold">
                    <i className="bi bi-x-circle-fill me-1"></i> Out of Stock
                  </span>
                )}
              </div>
            </div>
            <div className="col-6">
              <div className="small text-secondary fw-semibold">
                Product Classification
              </div>
              <div className="mt-1 text-white fw-bold">
                Category #
                {product.category_name || product.category_id || "N/A"}
              </div>
            </div>
          </div>

          {product.stock > 0 && (
            <div className="d-flex flex-wrap align-items-center gap-3">
              {/* Quantity Selector */}
              <div className="d-flex align-items-center border border-light border-opacity-10 rounded-pill p-1 bg-dark bg-opacity-30">
                <button
                  className="btn btn-link text-white py-1 px-3 fs-5 text-decoration-none"
                  onClick={() => setQty((prev) => Math.max(prev - 1, 1))}
                >
                  -
                </button>
                <span
                  className="px-2 fw-bold"
                  style={{ minWidth: "30px", textAlign: "center" }}
                >
                  {qty}
                </span>
                <button
                  className="btn btn-link text-white py-1 px-3 fs-5 text-decoration-none"
                  onClick={() =>
                    setQty((prev) => Math.min(prev + 1, product.stock))
                  }
                >
                  +
                </button>
              </div>

              {/* Add to Cart button */}
              <button
                className="btn btn-primary btn-lg px-5 py-3 rounded-pill d-flex align-items-center gap-2"
                onClick={handleAddToCart}
              >
                <i className="bi bi-bag-plus-fill fs-5"></i> Add To Cart
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Related Products Grid */}
      {relatedProducts.length > 0 && (
        <section className="mt-5 pt-5 border-top border-light border-opacity-10">
          <h3 className="text-white mb-4">You Might Also Like</h3>
          <div className="row g-4">
            {relatedProducts.map((p) => {
              const pImg = p.product_images || p.productImages || [];
              const src =
                pImg.length > 0 ? getImageUrl(pImg[0].image_url) : null;
              return (
                <div key={p.id} className="col-6 col-lg-3">
                  <div className="card glass-card h-100 d-flex flex-column overflow-hidden">
                    <div
                      className="bg-dark d-flex align-items-center justify-content-center"
                      style={{ height: "180px" }}
                    >
                      {src ? (
                        <img
                          src={src}
                          alt={p.name}
                          className="img-fluid"
                          style={{
                            maxHeight: "100%",
                            objectFit: "cover",
                            width: "100%",
                          }}
                        />
                      ) : (
                        <i className="bi bi-image text-secondary display-3"></i>
                      )}
                    </div>
                    <div className="card-body p-3 d-flex flex-column justify-content-between">
                      <h6 className="text-white mb-1 line-clamp-1">{p.name}</h6>
                      <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top border-light border-opacity-10">
                        <span className="fw-bold text-white">
                          ${Number(p.price).toFixed(2)}
                        </span>
                        <Link
                          to={`/products/${p.id}`}
                          className="btn btn-sm btn-outline-primary px-2 py-1"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailPage;
