import React, { useMemo } from "react";
import Sidebar from "./Sidebar";
import AdminNavbar from "./Navbar";
import { Outlet, useLocation } from "react-router-dom";
import { confirmLogout, showLogoutSuccess } from "../utils/logoutAlert";

const adminPages = [
  { path: "/admin/users", title: "Users" },
  { path: "/admin/products", title: "Products" },
  { path: "/admin/categories", title: "Categories" },
  { path: "/admin/orders", title: "Orders" },
  { path: "/admin", title: "Dashboard" },
];

const AdminLayout = () => {
  const location = useLocation();

  const adminUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  }, []);

  const pageTitle =
    adminPages.find((page) => location.pathname.startsWith(page.path))?.title ||
    "Admin";

  const handleLogout = async () => {
    const shouldLogout = await confirmLogout();
    if (!shouldLogout) return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await showLogoutSuccess();
    window.location.href = "/login";
  };

  return (
    <div className="admin-shell">
      <AdminNavbar
        pageTitle={pageTitle}
        userName={adminUser.name || adminUser.email || "Admin"}
        userEmail={adminUser.email}
        userImage={
          adminUser.image_Url || adminUser.profile_photo_url || adminUser.avatar
        }
        userId={adminUser.id}
        onLogout={handleLogout}
      />

      <div className="d-flex admin-layout">
        <Sidebar />

        <main className="admin-content p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
