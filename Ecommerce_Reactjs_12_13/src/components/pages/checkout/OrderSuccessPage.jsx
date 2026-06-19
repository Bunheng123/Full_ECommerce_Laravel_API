import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

const OrderSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const orderId = useMemo(
    () => searchParams.get("orderId") || "",
    [searchParams],
  );
  const [countdown, setCountdown] = useState(5);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (countdown === 0) {
      navigate("/products");
    }
  }, [countdown, navigate]);

  return (
    <div className="container min-vh-100 d-flex align-items-center justify-content-center py-5">
      <style>{`@keyframes success-pop { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }`}</style>
      <div
        className="glass-card p-5 border border-light border-opacity-10 text-center"
        style={{ maxWidth: "600px" }}
      >
        <div className="mb-4 d-flex justify-content-center">
          <div
            className="rounded-circle bg-success bg-opacity-10 d-flex align-items-center justify-content-center"
            style={{
              width: "120px",
              height: "120px",
              animation: "success-pop 0.4s ease-out forwards",
            }}
          >
            <i className="bi bi-check-lg fs-1 text-success"></i>
          </div>
        </div>
        <div className="mb-4">
          <span className="badge bg-success bg-opacity-10 text-success py-2 px-3 rounded-pill">
            Order Confirmed
          </span>
        </div>
        <h1 className="text-white display-6 fw-bold mb-3">
          Thank you for your purchase!
        </h1>
        <p className="text-secondary mb-4">
          Your order has been placed successfully. We are preparing your items
          and will notify you as soon as your package is on the way.
        </p>
        <div className="mb-4 p-3 rounded bg-dark bg-opacity-10 border border-light border-opacity-10">
          <div className="text-white small mb-2">Order ID</div>
          <div className="fw-bold text-white">{orderId || "N/A"}</div>
        </div>
        <div className="text-secondary mb-4">
          Redirecting to shop in {countdown}...
        </div>
        <Link
          to="/products"
          className="btn btn-primary btn-lg rounded-pill px-5"
        >
          Back to Shop
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
