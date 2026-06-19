import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  getAdminOrdersAPI,
  updateOrderStatusAPI,
} from "../../services/orderService";

const statuses = ["pending", "paid", "shipped", "completed", "cancelled"];

const STATUS_STYLES = {
  pending: { bg: "#292310", color: "#f59e0b" },
  paid: { bg: "#0d2b1e", color: "#10b981" },
  shipped: { bg: "#0d1f38", color: "#60a5fa" },
  completed: { bg: "#1a1033", color: "#a78bfa" },
  cancelled: { bg: "#2b0f0f", color: "#f87171" },
};

const StatusBadge = ({ status }) => {
  const style = STATUS_STYLES[status] || { bg: "#1e293b", color: "#94a3b8" };
  return (
    <span
      style={{
        background: style.bg,
        color: style.color,
        padding: "2px 10px",
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 600,
        textTransform: "capitalize",
        display: "inline-block",
      }}
    >
      {status}
    </span>
  );
};

// ─── Order Detail Drawer ──────────────────────────────────────────────────────
const OrderDrawer = ({ order, onClose, onStatusChange, updatingId }) => {
  const isOpen = !!order;
  const items = order ? parseItems(order.items) : [];

  // Trap Escape key
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return createPortal(
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,.5)",
          zIndex: 40,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "all" : "none",
          transition: "opacity .25s",
        }}
      />

      {/* Panel */}
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          height: "100vh",
          width: 420,
          maxWidth: "95vw",
          background: "#111827",
          borderLeft: "1px solid #1e293b",
          zIndex: 50,
          transform: isOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform .28s cubic-bezier(.4,0,.2,1)",
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
        }}
      >
        {order && (
          <>
            {/* Header */}
            <div
              style={{
                padding: "20px 20px 16px",
                borderBottom: "1px solid #1e293b",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                position: "sticky",
                top: 0,
                background: "#111827",
                zIndex: 1,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 16, color: "#fff" }}>
                  Order #{order.id}
                </div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                  {new Date(order.created_at).toLocaleString()}
                </div>
              </div>
              <button
                onClick={onClose}
                style={{
                  background: "#1e293b",
                  border: "none",
                  color: "#94a3b8",
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  cursor: "pointer",
                  fontSize: 14,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div
              style={{
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                gap: 24,
                flex: 1,
              }}
            >
              {/* Customer */}
              <Section label="Customer">
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                  }}
                >
                  <InfoTile label="Name" value={order.user_name || "—"} />
                  <InfoTile
                    label="Email"
                    value={order.user_email || "—"}
                    small
                  />
                </div>
              </Section>

              {/* Items — ALL items shown */}
              <Section label={`Items (${items.length})`}>
                {items.length === 0 ? (
                  <div style={{ color: "#64748b", fontSize: 12 }}>
                    No items found.
                  </div>
                ) : (
                  items.map((item) => {
                    const imageUrl =
                      item.image_url ||
                      getImageUrl(
                        item.productImages || item.product_images || item,
                      );
                    const lineTotal =
                      Number(item.price || 0) * Number(item.quantity || 1);
                    return (
                      <div
                        key={`drawer-${item.id}`}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "10px 0",
                          borderBottom: "1px solid #1e293b",
                        }}
                      >
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 8,
                            background: "#1e293b",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            overflow: "hidden",
                          }}
                        >
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={item.name || `Product ${item.id}`}
                              style={{
                                width: 44,
                                height: 44,
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <i
                              className="bi bi-image"
                              style={{ color: "#64748b" }}
                            />
                          )}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontWeight: 600,
                              fontSize: 13,
                              color: "#fff",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {item.name || `Product #${item.id}`}
                          </div>
                          <div
                            style={{
                              fontSize: 11,
                              color: "#64748b",
                              marginTop: 2,
                            }}
                          >
                            Qty: {item.quantity}
                            {item.price
                              ? ` · $${Number(item.price).toFixed(2)} each`
                              : ""}
                          </div>
                        </div>
                        {item.price && (
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: 13,
                              color: "#fff",
                              whiteSpace: "nowrap",
                            }}
                          >
                            ${lineTotal.toFixed(2)}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </Section>

              {/* Status */}
              <Section label="Update Status">
                <select
                  className="form-select form-select-sm"
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={(e) => onStatusChange(order.id, e.target.value)}
                  style={{
                    background: "#1e293b",
                    border: "1px solid #334155",
                    color: "#e2e8f0",
                  }}
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {updatingId === order.id && (
                  <div style={{ fontSize: 11, color: "#64748b", marginTop: 6 }}>
                    Updating…
                  </div>
                )}
              </Section>

              {/* Total */}
              <div
                style={{
                  background: "#1e293b",
                  borderRadius: 10,
                  padding: "14px 16px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ fontSize: 12, color: "#94a3b8" }}>
                  Order Total
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>
                  ${Number(order.total_price || 0).toFixed(2)}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>,
    document.body,
  );
};

const Section = ({ label, children }) => (
  <div>
    <div
      style={{
        fontSize: 10,
        textTransform: "uppercase",
        letterSpacing: ".08em",
        color: "#64748b",
        marginBottom: 10,
      }}
    >
      {label}
    </div>
    {children}
  </div>
);

const InfoTile = ({ label, value, small }) => (
  <div style={{ background: "#1e293b", borderRadius: 8, padding: "10px 12px" }}>
    <div
      style={{
        fontSize: 10,
        color: "#64748b",
        textTransform: "uppercase",
        letterSpacing: ".06em",
        marginBottom: 4,
      }}
    >
      {label}
    </div>
    <div
      style={{
        fontSize: small ? 11 : 13,
        fontWeight: 600,
        color: "#fff",
        wordBreak: "break-all",
      }}
    >
      {value}
    </div>
  </div>
);

// ─── Helpers (shared) ─────────────────────────────────────────────────────────
function parseItems(items) {
  if (Array.isArray(items)) return items;
  try {
    const parsed = JSON.parse(items);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getImageUrl(images) {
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
}

// ─── Main Component ───────────────────────────────────────────────────────────
const OrderList = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    setError("");
    try {
      const response = await getAdminOrdersAPI();
      const orderData =
        response.data.orders || response.data.data || response.data;
      setOrders(Array.isArray(orderData) ? orderData : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load orders");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Keep drawer in sync when order data updates (e.g. after status change)
  useEffect(() => {
    if (selectedOrder) {
      const updated = orders.find((o) => o.id === selectedOrder.id);
      if (updated) setSelectedOrder(updated);
    }
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  const totals = useMemo(
    () => ({
      count: orders.length,
      revenue: orders.reduce(
        (sum, order) => sum + Number(order.total_price || 0),
        0,
      ),
      pending: orders.filter((order) => order.status === "pending").length,
    }),
    [orders],
  );

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    setError("");
    try {
      const response = await updateOrderStatusAPI(orderId, status);
      const updatedOrder = response.data.order || response.data;
      setOrders((cur) =>
        cur.map((order) =>
          order.id === orderId ? { ...order, ...updatedOrder } : order,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update order status");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="d-flex flex-column flex-lg-row justify-content-between gap-3 mb-4">
        <div>
          <p className="text-uppercase text-secondary small fw-bold mb-1">
            Fulfillment
          </p>
          <h2 className="text-white mb-0">Order Dashboard</h2>
        </div>
        <select
          className="form-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ maxWidth: 220 }}
        >
          <option value="all">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="row g-3 mb-4">
        <MetricCard icon="bi-receipt" label="Orders" value={totals.count} />
        <MetricCard
          icon="bi-cash-stack"
          label="Revenue"
          value={`$${totals.revenue.toFixed(2)}`}
        />
        <MetricCard
          icon="bi-hourglass-split"
          label="Pending"
          value={totals.pending}
        />
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="glass-card p-3 p-lg-4 admin-surface">
        {isLoading ? (
          <div className="py-5 text-center">
            <div className="spinner-border text-light" role="status" />
            <p className="text-secondary mt-3 mb-0">Loading orders…</p>
          </div>
        ) : filteredOrders.length > 0 ? (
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
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const items = parseItems(order.items);
                  const isActive = selectedOrder?.id === order.id;
                  return (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      style={{
                        cursor: "pointer",
                        background: isActive
                          ? "rgba(96,165,250,.08)"
                          : undefined,
                      }}
                    >
                      <td>
                        <div className="fw-bold text-white">#{order.id}</div>
                        <div className="small text-secondary">
                          {new Date(order.created_at).toLocaleString()}
                        </div>
                      </td>
                      <td>
                        <div>{order.user_name}</div>
                        <div className="small text-secondary">
                          {order.user_email}
                        </div>
                      </td>
                      <td>
                        <div className="small">
                          {items.slice(0, 2).map((item) => {
                            const imageUrl =
                              item.image_url ||
                              getImageUrl(
                                item.productImages ||
                                  item.product_images ||
                                  item,
                              );
                            return (
                              <div
                                key={`${order.id}-${item.id}`}
                                className="d-flex align-items-center gap-2 mb-2"
                              >
                                <div
                                  className="d-flex align-items-center justify-content-center rounded overflow-hidden bg-dark"
                                  style={{ width: 40, height: 40 }}
                                >
                                  {imageUrl ? (
                                    <img
                                      src={imageUrl}
                                      alt={item.name || `Product ${item.id}`}
                                      style={{
                                        width: 40,
                                        height: 40,
                                        objectFit: "cover",
                                      }}
                                    />
                                  ) : (
                                    <i className="bi bi-image text-secondary" />
                                  )}
                                </div>
                                <div>
                                  {item.name || `Product #${item.id}`} ×{" "}
                                  {item.quantity}
                                </div>
                              </div>
                            );
                          })}
                          {items.length > 2 && (
                            <div className="text-secondary">
                              +{items.length - 2} more —{" "}
                              <span style={{ color: "#60a5fa", fontSize: 11 }}>
                                click row to see all
                              </span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td>${Number(order.total_price || 0).toFixed(2)}</td>
                      <td>
                        {/* Stop propagation so clicking the select doesn't open drawer */}
                        <div onClick={(e) => e.stopPropagation()}>
                          <select
                            className="form-select form-select-sm"
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value)
                            }
                          >
                            {statuses.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-5 text-center text-secondary">
            No orders found.
          </div>
        )}
      </div>

      {/* Order Detail Drawer */}
      <OrderDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={handleStatusChange}
        updatingId={updatingId}
      />
    </div>
  );
};

const MetricCard = ({ icon, label, value }) => (
  <div className="col-md-4">
    <div className="glass-card p-3 admin-metric-card">
      <div className="d-flex align-items-center gap-3">
        <div className="admin-metric-icon">
          <i className={`bi ${icon}`} />
        </div>
        <div>
          <div className="text-secondary small">{label}</div>
          <div className="fs-4 fw-bold text-white">{value}</div>
        </div>
      </div>
    </div>
  </div>
);

export default OrderList;
