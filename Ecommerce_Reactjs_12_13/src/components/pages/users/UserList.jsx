import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getUserAPI, deleteUserAPI } from "../../services/userService";
import { useAuth } from "../../hooks/useAuth";
import { confirmAction, showSuccess } from "../../utils/swalAlert";

const UserList = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("all");
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const filteredUsers = useMemo(() => {
    if (roleFilter === "all") return users;
    return users.filter((user) => user.role === roleFilter);
  }, [users, roleFilter]);

  const roleCounts = useMemo(
    () => ({
      all: users.length,
      admin: users.filter((user) => user.role === "admin").length,
      user: users.filter((user) => user.role === "user").length,
    }),
    [users],
  );

  const getImageUrl = (path) => {
    if (!path) return null;
    if (typeof path !== "string") return null;
    if (path.startsWith("http")) return path;
    const cleaned = path.replace(/^\/+/, "");
    const backend = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
    return `${backend}/${cleaned}`;
  };

  const handleDelete = async (id) => {
    if (Number(currentUser?.id) === Number(id)) {
      setError("You cannot delete your own account");
      return;
    }

    const shouldDelete = await confirmAction({
      title: "Delete user?",
      text: "This user account will be permanently removed.",
      confirmButtonText: "Yes, delete",
    });
    if (!shouldDelete) return;

    setLoading(true);
    setError(null);
    try {
      await deleteUserAPI(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      await showSuccess({
        title: "User deleted",
        text: "The user account has been removed.",
      });
    } catch (err) {
      console.error("Delete failed:", err);
      setError(err.response?.data?.message || "Failed to delete user");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await getUserAPI();
        const userData =
          response.data.users || response.data.data || response.data;
        setUsers(Array.isArray(userData) ? userData : []);
      } catch (error) {
        console.error("Error fetching users:", error);
        setError(error.response?.data?.message || "Failed to fetch users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="container-fluid py-4 admin-page-shell">
      <div className="glass-card p-4 admin-surface mb-4">
        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
          <div>
            <h2 className="mb-1">Users List</h2>
            <p className="text-secondary mb-0">
              Manage registered users with a clear admin view.
            </p>
          </div>
          <Link to="/admin/users/create" className="btn btn-primary px-4 py-2">
            Create User
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger bg-danger bg-opacity-10 border-0 text-white">
          {error}
        </div>
      )}

      <div className="glass-card admin-surface p-4">
        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4">
          <div>
            <h5 className="mb-1">Filter by role</h5>
            <p className="text-secondary mb-0">
              Showing {filteredUsers.length} of {users.length} users.
            </p>
          </div>
          <div className="btn-group" role="group" aria-label="Filter users by role">
            {[
              { value: "all", label: "All" },
              { value: "admin", label: "Admin" },
              { value: "user", label: "User" },
            ].map((filter) => (
              <button
                key={filter.value}
                type="button"
                className={`btn ${
                  roleFilter === filter.value
                    ? "btn-primary"
                    : "btn-outline-primary"
                }`}
                onClick={() => setRoleFilter(filter.value)}
              >
                {filter.label} ({roleCounts[filter.value]})
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="py-5 text-center">
            <div className="spinner-border text-light" role="status"></div>
            <p className="text-secondary mt-3 mb-0">Loading users...</p>
          </div>
        ) : filteredUsers.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0 admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td className="d-flex align-items-center gap-3">
                      {(() => {
                        const avatar =
                          user.image_Url ||
                          user.profile_photo_url ||
                          user.profile_photo_path ||
                          user.avatar ||
                          user.photo;
                        const src = getImageUrl(avatar);
                        return (
                          <>
                            {src ? (
                              <img
                                src={src}
                                alt={user.name}
                                className="rounded-circle"
                                style={{
                                  width: 40,
                                  height: 40,
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              <div
                                className="rounded-circle"
                                style={{
                                  width: 40,
                                  height: 40,
                                  background: "rgba(255,255,255,0.1)",
                                }}
                              />
                            )}
                            <span>{user.name}</span>
                          </>
                        );
                      })()}
                    </td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => navigate(`/admin/users/${user.id}`)}
                      >
                        View
                      </button>
                      <Link
                        to={`/admin/users/${user.id}/edit`}
                        type="button"
                        className="btn btn-sm btn-outline-warning me-2"
                      >
                        Edit
                      </Link>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        disabled={Number(currentUser?.id) === Number(user.id)}
                        onClick={() => handleDelete(user.id)}
                        title={
                          Number(currentUser?.id) === Number(user.id)
                            ? "You cannot delete your own account"
                            : "Delete user"
                        }
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-secondary">
            {users.length > 0
              ? `No ${roleFilter} users found.`
              : "No users found."}
          </p>
        )}
      </div>
    </div>
  );
};

export default UserList;
