import { useState } from "react";
import AuthForm from "./components/AuthForm";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  const login = (value) => {
    localStorage.setItem("token", value);
    setToken(value);
  };
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return token ? <Dashboard onLogout={logout} /> : <AuthForm onLogin={login} />;
}