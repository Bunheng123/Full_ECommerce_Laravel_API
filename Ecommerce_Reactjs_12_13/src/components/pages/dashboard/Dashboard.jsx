import { useEffect, useMemo, useState } from "react";
import { getAdminCategoriesAPI } from "../../services/categoryService";
import { getAdminOrdersAPI } from "../../services/orderService";
import { getAdminProductsAPI } from "../../services/productService";
import { getUserAPI } from "../../services/userService";

const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [usersResponse, productsResponse, ordersResponse, categoriesResponse] =
          await Promise.all([
            getUserAPI(),
            getAdminProductsAPI(),
            getAdminOrdersAPI(),
            getAdminCategoriesAPI(),
          ]);

        const userData =
          usersResponse.data.users ||
          usersResponse.data.data ||
          usersResponse.data;
        const productData =
          productsResponse.data.products ||
          productsResponse.data.data ||
          productsResponse.data;
        const orderData =
          ordersResponse.data.orders ||
          ordersResponse.data.data ||
          ordersResponse.data;
        const categoryData =
          categoriesResponse.data.categories ||
          categoriesResponse.data.data ||
          categoriesResponse.data;

        setUsers(Array.isArray(userData) ? userData : []);
        setProducts(Array.isArray(productData) ? productData : []);
        setOrders(Array.isArray(orderData) ? orderData : []);
        setCategories(Array.isArray(categoryData) ? categoryData : []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = useMemo(() => {
    const revenue = orders.reduce(
      (sum, order) => sum + Number(order.total_price || 0),
      0,
    );
    const pendingOrders = orders.filter(
      (order) => order.status === "pending",
    ).length;
    const lowStockProducts = products.filter(
      (product) => Number(product.stock || 0) <= 5,
    ).length;
    const activeProducts = products.filter(
      (product) => (product.status || "active") === "active",
    ).length;

    return {
      revenue,
      pendingOrders,
      lowStockProducts,
      activeProducts,
      admins: users.filter((user) => user.role === "admin").length,
      customers: users.filter((user) => user.role === "user").length,
    };
  }, [orders, products, users]);

  const recentOrders = useMemo(
    () =>
      [...orders]
        .sort((first, second) => new Date(second.created_at) - new Date(first.created_at))
        .slice(0, 5),
    [orders],
  );

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="d-flex flex-column gap-4">
        <div className="glass-card p-4 admin-surface">
          <div className="d-flex flex-column flex-lg-row justify-content-between gap-3">
            <div>
              <h1 className="mb-2">Welcome back, Admin</h1>
              <p className="text-secondary mb-0">
                Live overview from users, catalog, and order activity.
              </p>
            </div>
            <div className="text-secondary small">
              Last updated {new Date().toLocaleString()}
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {isLoading ? (
          <div className="glass-card p-5 admin-surface text-center">
            <div className="spinner-border text-light" role="status"></div>
            <p className="text-secondary mt-3 mb-0">Loading dashboard...</p>
          </div>
        ) : (
          <>
            <div className="row g-4">
              <MetricCard
                color="bg-primary"
                icon="bi-people-fill"
                label="Total Users"
                value={users.length}
                detail={`${stats.admins} admins, ${stats.customers} users`}
              />
              <MetricCard
                color="bg-success"
                icon="bi-box-seam"
                label="Products"
                value={products.length}
                detail={`${stats.activeProducts} active, ${stats.lowStockProducts} low stock`}
              />
              <MetricCard
                color="bg-warning"
                icon="bi-bag-check"
                label="Orders"
                value={orders.length}
                detail={`${stats.pendingOrders} pending review`}
              />
              <MetricCard
                color="bg-info"
                icon="bi-currency-dollar"
                label="Revenue"
                value={formatCurrency(stats.revenue)}
                detail="All recorded orders"
              />
            </div>

            <div className="row g-4">
              <div className="col-lg-8">
                <div className="glass-card p-4 admin-surface h-100">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <h4 className="mb-0">Recent Orders</h4>
                    <span className="text-secondary small">
                      {recentOrders.length} latest
                    </span>
                  </div>
                  {recentOrders.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-dark table-hover align-middle mb-0 admin-table">
                        <thead>
                          <tr>
                            <th>Order</th>
                            <th>Customer</th>
                            <th>Total</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentOrders.map((order) => (
                            <tr key={order.id}>
                              <td>
                                <div className="fw-bold text-white">#{order.id}</div>
                                <div className="small text-secondary">
                                  {order.created_at
                                    ? new Date(order.created_at).toLocaleString()
                                    : "No date"}
                                </div>
                              </td>
                              <td>
                                <div>{order.user_name || "Guest"}</div>
                                <div className="small text-secondary">
                                  {order.user_email || "No email"}
                                </div>
                              </td>
                              <td>{formatCurrency(Number(order.total_price || 0))}</td>
                              <td>
                                <span className="badge text-bg-secondary">
                                  {order.status || "pending"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="py-4 text-center text-secondary">
                      No orders found.
                    </div>
                  )}
                </div>
              </div>

              <div className="col-lg-4">
                <div className="glass-card p-4 admin-surface h-100">
                  <h4 className="mb-3">Catalog Snapshot</h4>
                  <DashboardLine label="Categories" value={categories.length} />
                  <DashboardLine
                    label="Active Products"
                    value={stats.activeProducts}
                  />
                  <DashboardLine
                    label="Low Stock Products"
                    value={stats.lowStockProducts}
                  />
                  <DashboardLine
                    label="Pending Orders"
                    value={stats.pendingOrders}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const MetricCard = ({ color, detail, icon, label, value }) => (
  <div className="col-sm-6 col-xl-3">
    <div className="glass-card p-4 admin-surface admin-metric-card h-100">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <p className="text-secondary mb-1">{label}</p>
          <h3>{value}</h3>
        </div>
        <div className={`admin-metric-icon ${color} text-white`}>
          <i className={`bi ${icon}`}></i>
        </div>
      </div>
      <small className="text-secondary">{detail}</small>
    </div>
  </div>
);

const DashboardLine = ({ label, value }) => (
  <div className="d-flex align-items-center justify-content-between border-bottom border-secondary border-opacity-25 py-3">
    <span className="text-secondary">{label}</span>
    <span className="fw-bold text-white">{value}</span>
  </div>
);

export default Dashboard;
