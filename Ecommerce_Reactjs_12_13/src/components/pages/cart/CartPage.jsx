import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CartContext } from "../../contexts/CartContext";
import { AuthContext } from "../../contexts/AuthContext";
import { confirmAction, showSuccess } from "../../utils/swalAlert";

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, updateQuantity, removeFromCart, clearCart, cartSubtotal } =
    useContext(CartContext);
  const { user } = useContext(AuthContext);

  // Financial calculations
  const shippingCost = cartSubtotal >= 99 || cartSubtotal === 0 ? 0 : 9.99;
  const cartTotal = cartSubtotal + shippingCost;

  const getImageUrl = (images) => {
    if (!images) return null;
    const firstImage = Array.isArray(images) ? images[0] : images;
    let path = null;

    if (typeof firstImage === "string") {
      path = firstImage;
    } else if (typeof firstImage === "object" && firstImage !== null) {
      path =
        firstImage.image_url ||
        firstImage.image_Url ||
        firstImage.url ||
        firstImage.path ||
        null;
    }

    if (!path) return null;
    if (path.startsWith("http")) return path;
    const backend = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
    return `${backend}/${path.replace(/^\/+/, "")}`;
  };

  const handleCheckout = () => {
    if (!user) {
      navigate("/login?redirect=/checkout");
      return;
    }

    navigate("/checkout");
  };

  const handleClearCart = async () => {
    const shouldClear = await confirmAction({
      title: "Clear cart?",
      text: "All items will be removed from your shopping cart.",
      confirmButtonText: "Yes, clear cart",
      cancelButtonText: "Keep items",
    });
    if (!shouldClear) return;

    await clearCart();
    await showSuccess({
      title: "Cart cleared",
      text: "Your shopping cart is now empty.",
    });
  };

  return (
    <div className="container py-5">
      <h1 className="text-white display-5 fw-extrabold mb-5">
        Your Shopping Cart
      </h1>

      {cart.length > 0 ? (
        <div className="row g-4">
          {/* Cart Items List */}
          <div className="col-lg-8">
            <div className="d-flex flex-column gap-3">
              {cart.map((item) => {
                const product = item.product || item;
                const imageSource =
                  product.product_images ||
                  product.productImages ||
                  item.product_images ||
                  item.productImages ||
                  [];
                const img = getImageUrl(imageSource);
                const name = product.name || item.name;
                const price = Number(product.price ?? item.price ?? 0);
                const itemActionId =
                  user && item.id ? item.id : item.product_id;

                return (
                  <div
                    key={item.id ?? item.product_id}
                    className="card glass-card p-3 overflow-hidden border border-light border-opacity-10"
                  >
                    <div className="row align-items-center g-3">
                      {/* Product Thumbnail */}
                      <div className="col-md-2 text-center text-md-start">
                        <div
                          className="bg-dark rounded p-1 d-inline-flex align-items-center justify-content-center"
                          style={{ width: "80px", height: "80px" }}
                        >
                          {img ? (
                            <img
                              src={img}
                              alt={name}
                              className="img-fluid rounded"
                              style={{ maxHeight: "100%", objectFit: "cover" }}
                            />
                          ) : (
                            <i className="bi bi-image text-secondary fs-2"></i>
                          )}
                        </div>
                      </div>

                      {/* Product details */}
                      <div className="col-md-4 text-center text-md-start">
                        <h6 className="text-white fw-bold mb-1">{name}</h6>
                        <span className="text-secondary small">
                          ID: #{item.id ?? item.product_id}
                        </span>
                      </div>

                      {/* Pricing */}
                      <div className="col-md-2 text-center text-md-start">
                        <div className="small text-secondary">Unit Price</div>
                        <div className="text-white fw-bold">
                          ${price.toFixed(2)}
                        </div>
                      </div>

                      {/* Quantity Modifier */}
                      <div className="col-md-3 d-flex justify-content-center">
                        <div className="d-flex align-items-center border border-light border-opacity-10 rounded-pill p-1 bg-dark bg-opacity-30">
                          <button
                            className="btn btn-link text-white py-0 px-2 fs-5 text-decoration-none"
                            onClick={() =>
                              updateQuantity(itemActionId, item.quantity - 1)
                            }
                          >
                            -
                          </button>
                          <span
                            className="px-2 fw-bold"
                            style={{ minWidth: "25px", textAlign: "center" }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            className="btn btn-link text-white py-0 px-2 fs-5 text-decoration-none"
                            onClick={() =>
                              updateQuantity(itemActionId, item.quantity + 1)
                            }
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Trash action */}
                      <div className="col-md-1 text-center text-md-end">
                        <button
                          className="btn btn-sm btn-link text-danger fs-5 hover-opacity p-0"
                          onClick={() => removeFromCart(itemActionId)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 text-start">
              <button
                className="btn btn-secondary btn-sm"
                onClick={handleClearCart}
              >
                Clear Cart
              </button>
            </div>
          </div>

          {/* Checkout Order Summary */}
          <div className="col-lg-4">
            <div
              className="glass-card p-4 border border-light border-opacity-10 sticky-top"
              style={{ top: "100px" }}
            >
              <h5 className="text-white fw-bold mb-4 border-bottom border-light border-opacity-10 pb-2">
                Order Summary
              </h5>

              <div className="d-flex justify-content-between mb-3">
                <span className="text-secondary">Subtotal</span>
                <span className="text-white fw-bold">
                  ${cartSubtotal.toFixed(2)}
                </span>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span className="text-secondary">Shipping</span>
                <span className="text-white">
                  {shippingCost === 0 ? (
                    <span className="text-success fw-bold">FREE</span>
                  ) : (
                    `$${shippingCost.toFixed(2)}`
                  )}
                </span>
              </div>

              {shippingCost > 0 && (
                <div className="alert bg-primary bg-opacity-10 border border-primary border-opacity-25 text-primary small py-2 px-3 mb-4">
                  <i className="bi bi-info-circle-fill me-1"></i> Add{" "}
                  <strong>${(99 - cartSubtotal).toFixed(2)}</strong> more to get
                  free express shipping!
                </div>
              )}

              <div className="d-flex justify-content-between mb-4 pt-3 border-top border-light border-opacity-10">
                <span className="text-white fw-bold fs-5">Total</span>
                <span className="text-gradient fw-extrabold fs-5">
                  ${cartTotal.toFixed(2)}
                </span>
              </div>

              <button
                className="btn btn-primary w-100 py-3 rounded-pill fw-bold fs-6 d-flex align-items-center justify-content-center gap-2"
                onClick={handleCheckout}
              >
                <>
                  <i className="bi bi-shield-lock-fill"></i> Proceed To Checkout
                </>
              </button>

              <div className="text-center mt-3 text-secondary small">
                <i className="bi bi-lock-fill text-secondary me-1"></i>{" "}
                Encrypted Stripe & PayPal checkouts.
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="text-center py-5 glass-card border border-light border-opacity-10"
          style={{ maxWidth: "640px", margin: "0 auto" }}
        >
          <i className="bi bi-cart-x display-1 text-secondary mb-4 d-block"></i>
          <h3 className="text-white mb-2">Your Cart is Empty</h3>
          <p
            className="text-secondary mx-auto mb-4 small"
            style={{ maxWidth: "420px" }}
          >
            Looks like you haven't added any products to your cart yet. Head
            back to the store and browse our tech gear catalog.
          </p>
          <Link
            to="/products"
            className="btn btn-primary px-5 py-3 rounded-pill"
          >
            Return to Store
          </Link>
        </div>
      )}
    </div>
  );
};

export default CartPage;
