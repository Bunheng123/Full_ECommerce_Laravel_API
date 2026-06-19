import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LoginAccount } from "../../services/authService";
import { AuthContext } from "../../contexts/AuthContext";
import { CartContext } from "../../contexts/CartContext";
import { showError } from "../../utils/swalAlert";

const Login = () => {
  const { HandleLogin, user, token } = useContext(AuthContext);
  const { reloadCart } = useContext(CartContext);
  const [searchParams] = useSearchParams();

  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    if (token && user) {
      const nextPath = user.role === "admin" ? "/admin" : "/user/homepage";
      navigate(nextPath, { replace: true });
    }
  }, [token, user, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const res = await LoginAccount(formData);

      console.log(res.data);
      console.log(res.data.status);

      if (res.data.status == "success") {
        await HandleLogin(res.data.user, res.data.token);
        await reloadCart?.();
        const redirectPath = searchParams.get("redirect");
        const nextPath =
          redirectPath ||
          (res.data.user.role === "admin" ? "/admin" : "/user/homepage");
        navigate(nextPath);
      } else {
        await showError({
          title: "Login failed",
          text: "Invalid email and password",
        });
        navigate("/");
      }
    } catch (error) {
      console.error("Login error:", error);
      const apiMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message;
      await showError({
        title: "Login failed",
        text: apiMessage || "Server error or invalid credentials",
      });
    }
  };

  return (
    <div className="container min-vh-100 d-flex align-items-center justify-content-center">
      <div className="row w-100 justify-content-center">
        <div className="col-12 col-sm-10 col-md-7 col-lg-5 col-xl-4">
          <div className="card shadow-lg border-1">
            <div className="card-body p-4">
              <h3 className="text-center mb-4">Login</h3>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">
                    Email
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="password" className="form-label">
                    Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100">
                  Login
                </button>
              </form>

              <p className="text-center mt-3 mb-0">
                Don't have an account? <Link to="/register">Register</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
