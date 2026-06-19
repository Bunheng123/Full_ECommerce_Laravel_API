import { createContext, useState } from "react";
import { api } from "../api/axios";
import { syncCartAfterLogin } from "../services/cartService";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  const HandleLogin = async (user, token) => {
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);

    localStorage.setItem("token", token);
    setToken(token);

    try {
      await syncCartAfterLogin();
    } catch (error) {
      console.error("Cart sync failed after login", error);
    }

    window.dispatchEvent(new Event("auth:login"));
  };

  const HandleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout API failed", error);
    }

    localStorage.clear();
    setUser(null);
    setToken(null);
    window.dispatchEvent(new Event("auth:logout"));
  };

  const UpdateUser = (updatedUser) => {
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        HandleLogin,
        HandleLogout,
        UpdateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
