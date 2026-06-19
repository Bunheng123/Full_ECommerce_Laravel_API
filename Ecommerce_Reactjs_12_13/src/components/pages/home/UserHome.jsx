import { useAuth } from "../../hooks/useAuth";
import { Link } from "react-router-dom";

const UserHome = () => {
  const { user } = useAuth();

  return (
    <div className="container min-vh-100 d-flex flex-column justify-content-center align-items-center">
      <div className="card shadow-sm p-4" style={{ maxWidth: 640, width: "100%" }}>
        <div className="card-body text-center">
          <h1 className="card-title mb-3">User Homepage</h1>
          <p className="card-text mb-4">
            Welcome back, {user?.name || user?.email || "User"}! This is your personal homepage.
          </p>
          <Link to="/" className="btn btn-secondary">
            Back to public homepage
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UserHome;
