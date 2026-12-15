import { useState } from "react";
import { api } from "../api";

export default function AuthForm({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      const data = await api(`/auth/${isNew ? "register" : "login"}`, "POST", body);
      onLogin(data.token);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <h1>Job Tracker</h1>
      <form onSubmit={submit}>
        {isNew && <input name="name" placeholder="Name" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength="6" required />
        <button>{isNew ? "Register" : "Log in"}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <button onClick={() => { setIsNew(!isNew); setError(""); }}>
        {isNew ? "I have an account" : "Create an account"}
      </button>
    </main>
  );
}