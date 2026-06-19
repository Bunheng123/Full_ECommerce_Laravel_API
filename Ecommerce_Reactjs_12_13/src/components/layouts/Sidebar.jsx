import React from "react";
import { NavLink } from "react-router-dom";

const sidebarItems = [
  { end: true, to: "/admin", label: "Dashboard", icon: "bi-speedometer2" },
  { to: "/admin/users", label: "Users", icon: "bi-people-fill" },
  { to: "/admin/products", label: "Products", icon: "bi-box-seam" },
  { to: "/admin/categories", label: "Categories", icon: "bi-tag-fill" },
  { to: "/admin/orders", label: "Orders", icon: "bi-receipt" },
];

const Sidebar = () => {
  return (
    <aside className="admin-sidebar d-flex flex-column p-4">
      <ul className="nav nav-pills flex-column gap-2">
        {sidebarItems.map((item) => (
          <SidebarItem key={item.to} {...item} />
        ))}

        <li>
          <hr className="border-secondary my-2" />
        </li>

        <SidebarItem to="/" label="Visit Store" icon="bi-shop" />
      </ul>
    </aside>
  );
};

const SidebarItem = ({ to, label, icon, end }) => {
  return (
    <li>
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) =>
          `nav-link d-flex align-items-center gap-3 px-3 py-2 rounded ${isActive ? "active-sidebar-item" : "text-white text-opacity-85"}`
        }
      >
        <span className="sidebar-icon d-flex align-items-center justify-content-center">
          <i className={`bi ${icon}`}></i>
        </span>
        <span>{label}</span>
      </NavLink>
    </li>
  );
};

export default Sidebar;
