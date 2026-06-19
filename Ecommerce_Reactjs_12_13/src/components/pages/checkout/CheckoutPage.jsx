import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useContext } from "react";
import { CartContext } from "../../contexts/CartContext";
import { placeOrderAPI } from "../../services/orderService";

const CheckoutPage = () => {
  const { user } = useAuth();
  const { cart, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [delivery, setDelivery] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login?redirect=/checkout", { replace: true });
    }
  }, [user, navigate]);

  const normalizedCart = useMemo(() => {
    return cart.map((item) => {
      const product = item.product || item;
      const product_id = item.product_id || item.id;
      return {
        id: item.id || product_id,
        product_id,
        quantity: item.quantity,
        product,
      };
    });
  }, [cart]);

  const subtotal = normalizedCart.reduce(
    (sum, item) =>
      sum + Number(item.product.price || item.price || 0) * item.quantity,
    0,
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDelivery((prev) => ({ ...prev, [name]: value }));
  };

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
    return path.startsWith("http")
      ? path
      : `${import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000"}/${path.replace(/^\/+/, "")}`;
  };

  const handleContinueToConfirm = () => {
    if (
      !delivery.fullName ||
      !delivery.email ||
      !delivery.phone ||
      !delivery.address
    ) {
      setError("Please complete all delivery fields before continuing.");
      return;
    }
    setError("");
    setStep(3);
  };

  const handlePlaceOrder = async () => {
    setError("");

    if (
      !delivery.fullName ||
      !delivery.email ||
      !delivery.phone ||
      !delivery.address
    ) {
      setError(
        "Please complete all delivery fields before placing your order.",
      );
      setStep(2);
      return;
    }

    if (!normalizedCart.length) {
      setError("Your cart is empty.");
      return;
    }

    const orderPayload = {
      user_name: delivery.fullName,
      user_email: delivery.email,
      total_price: Number(subtotal.toFixed(2)),
      payment_method: paymentMethod,
      items: normalizedCart.map((item) => ({
        id: item.product_id,
        quantity: item.quantity,
      })),
    };

    try {
      setIsSubmitting(true);
      const response = await placeOrderAPI(orderPayload);
      const orderId = response.data?.order?.id;
      await clearCart();
      navigate(`/order-success?orderId=${orderId || ""}`);
    } catch (err) {
      const apiMessage =
        err.response?.data?.message || err.response?.data?.error || err.message;
      setError(apiMessage || "Unable to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepItems = [
    { id: 1, label: "Review" },
    { id: 2, label: "Delivery & Payment" },
    { id: 3, label: "Confirm" },
  ];

  return (
    <div className="container py-5">
      <h1 className="text-white display-5 fw-extrabold mb-5">Checkout</h1>

      <div className="glass-card p-4 border border-light border-opacity-10 mb-4">
        <div className="position-relative mb-4" style={{ minHeight: "70px" }}>
          <div
            className="position-absolute top-50 start-0 end-0"
            style={{
              height: "2px",
              background: "rgba(255,255,255,0.12)",
              transform: "translateY(-50%)",
              zIndex: 0,
            }}
          />
          <div
            className="d-flex justify-content-between position-relative"
            style={{ zIndex: 1 }}
          >
            {stepItems.map((item) => (
              <div
                key={item.id}
                className="text-center"
                style={{ width: "100px" }}
              >
                <div
                  className={`rounded-circle d-inline-flex align-items-center justify-content-center mb-2 ${
                    step === item.id
                      ? "bg-primary text-white"
                      : "bg-dark bg-opacity-50 text-secondary"
                  }`}
                  style={{ width: "42px", height: "42px" }}
                >
                  {item.id}
                </div>
                <div className="text-secondary small">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          {step === 1 && (
            <div className="glass-card p-4 border border-light border-opacity-10">
              <h3 className="text-white fw-bold mb-4">Your Order</h3>
              {normalizedCart.length > 0 ? (
                <div
                  className="mb-4"
                  style={{ maxHeight: "420px", overflowY: "auto" }}
                >
                  {normalizedCart.map((item) => {
                    const product = item.product || {};
                    const imageUrl = getImageUrl(
                      product.productImages || product.product_images || [],
                    );
                    return (
                      <div
                        key={item.id}
                        className="d-flex gap-3 align-items-center p-3 mb-3 bg-dark bg-opacity-10 rounded"
                      >
                        <div
                          className="flex-shrink-0"
                          style={{ width: "80px", height: "80px" }}
                        >
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={product.name}
                              className="img-fluid rounded"
                              style={{
                                width: "80px",
                                height: "80px",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <div className="bg-secondary bg-opacity-25 rounded w-100 h-100 d-flex align-items-center justify-content-center">
                              <i className="bi bi-image fs-3 text-secondary"></i>
                            </div>
                          )}
                        </div>
                        <div className="flex-grow-1">
                          <div className="text-white fw-bold mb-1">
                            {product.name || "Product"}
                          </div>
                          <div className="text-secondary small mb-1">
                            Qty: {item.quantity}
                          </div>
                          <div className="text-secondary small">
                            Unit: ${Number(product.price || 0).toFixed(2)}
                          </div>
                        </div>
                        <div className="text-end text-white fw-bold">
                          $
                          {(Number(product.price || 0) * item.quantity).toFixed(
                            2,
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-secondary">No items in cart.</div>
              )}

              <button
                className="btn btn-primary w-100 py-3 rounded-pill"
                onClick={() => setStep(2)}
                disabled={!normalizedCart.length}
              >
                Continue to Delivery
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="glass-card p-4 border border-light border-opacity-10">
              <h3 className="text-white fw-bold mb-4">Delivery & Payment</h3>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <div className="mb-4">
                <h5 className="text-white fw-bold mb-3">
                  Delivery Information
                </h5>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label text-secondary">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={delivery.fullName}
                      onChange={handleChange}
                      className="form-control bg-dark text-white border-0"
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={delivery.email}
                      onChange={handleChange}
                      className="form-control bg-dark text-white border-0"
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-secondary">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={delivery.phone}
                      onChange={handleChange}
                      className="form-control bg-dark text-white border-0"
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-secondary">
                      Delivery Address
                    </label>
                    <textarea
                      name="address"
                      value={delivery.address}
                      onChange={handleChange}
                      className="form-control bg-dark text-white border-0"
                      rows="4"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <h5 className="text-white fw-bold mb-3">Payment Method</h5>
                <div className="row g-3">
                  <div
                    className={`col-12 ${paymentMethod === "cod" ? "border border-primary border-2" : "border border-light border-opacity-10"} rounded p-3`}
                  >
                    <label className="d-flex align-items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        checked={paymentMethod === "cod"}
                        onChange={() => setPaymentMethod("cod")}
                        className="form-check-input mt-1"
                      />
                      <div>
                        <div className="fw-bold text-white">
                          Cash on Delivery
                        </div>
                        <div className="text-secondary small">
                          Pay when your order arrives
                        </div>
                      </div>
                    </label>
                  </div>

                  <div
                    className={`col-12 ${paymentMethod === "bank_transfer" ? "border border-primary border-2" : "border border-light border-opacity-10"} rounded p-3`}
                  >
                    <label className="d-flex align-items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="bank_transfer"
                        checked={paymentMethod === "bank_transfer"}
                        onChange={() => setPaymentMethod("bank_transfer")}
                        className="form-check-input mt-1"
                      />
                      <div>
                        <div className="fw-bold text-white">Bank Transfer</div>
                        <div className="text-secondary small mb-2">
                          Transfer and we will confirm your order.
                        </div>
                        <div className="text-secondary small">
                          Bank name: Apex Bank
                        </div>
                        <div className="text-secondary small">
                          Account number: 1234567890
                        </div>
                        <div className="text-secondary small">
                          Account name: ApexStore Ltd.
                        </div>
                      </div>
                    </label>
                  </div>
                </div>

                {paymentMethod === "bank_transfer" && (
                  <div className="mt-3 p-3 bg-dark bg-opacity-10 rounded border border-light border-opacity-10">
                    <div className="text-secondary small mb-2">
                      Please transfer the exact amount and keep your receipt.
                    </div>
                  </div>
                )}
              </div>

              <button
                className="btn btn-link text-secondary mt-4 p-0"
                onClick={() => setStep(1)}
              >
                &larr; Back
              </button>

              <button
                className="btn btn-primary w-100 py-3 rounded-pill mt-3"
                onClick={handleContinueToConfirm}
              >
                Continue to Confirm
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="glass-card p-4 border border-light border-opacity-10">
              <h3 className="text-white fw-bold mb-4">Confirm Your Order</h3>

              <div className="mb-4 p-3 bg-dark bg-opacity-10 rounded border border-light border-opacity-10">
                <div className="text-secondary small mb-2">Name</div>
                <div className="text-white mb-3">{delivery.fullName}</div>

                <div className="text-secondary small mb-2">Email</div>
                <div className="text-white mb-3">{delivery.email}</div>

                <div className="text-secondary small mb-2">Phone</div>
                <div className="text-white mb-3">{delivery.phone}</div>

                <div className="text-secondary small mb-2">Address</div>
                <div className="text-white mb-3">{delivery.address}</div>

                <div className="text-secondary small mb-2">Payment Method</div>
                <div className="text-white fw-bold">
                  {paymentMethod === "cod"
                    ? "Cash on Delivery"
                    : "Bank Transfer"}
                </div>
              </div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <button
                className="btn btn-link text-secondary mb-3 p-0"
                onClick={() => setStep(2)}
              >
                &larr; Back
              </button>

              <button
                className="btn btn-primary w-100 py-3 rounded-pill"
                onClick={handlePlaceOrder}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    Placing Order...
                  </>
                ) : (
                  "Place Order"
                )}
              </button>
            </div>
          )}
        </div>

        <div className="col-lg-5">
          <div
            className="glass-card p-4 border border-light border-opacity-10 h-100 sticky-top"
            style={{ top: "100px" }}
          >
            <h3 className="text-white fw-bold mb-4">Order Summary</h3>
            <div className="list-group gap-3 mb-4">
              {normalizedCart.map((item) => {
                const product = item.product || {};
                return (
                  <div
                    key={item.id}
                    className="d-flex justify-content-between text-white p-3 bg-dark bg-opacity-10 rounded"
                  >
                    <span>
                      {product.name || "Product"} x{item.quantity}
                    </span>
                    <span>
                      ${(Number(product.price || 0) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="p-3 bg-dark bg-opacity-10 rounded border border-light border-opacity-10">
              <div className="d-flex justify-content-between mb-2 text-secondary">
                Subtotal
              </div>
              <div className="d-flex justify-content-between fs-5 fw-bold text-white">
                ${subtotal.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
