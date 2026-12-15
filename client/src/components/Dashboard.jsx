import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api";
import ApplicationForm from "./ApplicationForm";

export default function Dashboard({ onLogout }) {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    const requestId = ++latestRequest.current;
    try {
      const results = await api(`/applications?${new URLSearchParams({ q, status })}`);
      if (requestId === latestRequest.current) {
        setItems(results);
        setError("");
      }
    } catch (err) {
      if (requestId === latestRequest.current) setError(err.message);
    }
  }, [q, status]);

  useEffect(() => { load(); }, [load]);

  async function save(data) {
    try {
      await api(editing ? `/applications/${editing._id}` : "/applications", editing ? "PUT" : "POST", data);
      setEditing(null);
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this application?")) return;
    try {
      await api(`/applications/${id}`, "DELETE");
      if (editing?._id === id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <h1>My Applications</h1>
      <button onClick={onLogout}>Log out</button>
      <ApplicationForm key={editing?._id || "new"} item={editing} onSave={save} onCancel={() => setEditing(null)} />
      {error && <p className="error">{error}</p>}
      <input placeholder="Search company" value={q} onChange={(e) => setQ(e.target.value)} />
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        {["Applied", "Interview", "Offer", "Rejected"].map((s) => <option key={s}>{s}</option>)}
      </select>
      {items.length === 0 && <p>No applications found.</p>}
      {items.map((a) => (
        <article key={a._id}>
          <h3>{a.company}: {a.role}</h3>
          <p>{a.status}{a.followUpDate && ` | Follow up: ${a.followUpDate.slice(0, 10)}`}</p>
          <p>{a.notes}</p>
          <button onClick={() => setEditing(a)}>Edit</button>
          <button onClick={() => remove(a._id)}>Delete</button>
        </article>
      ))}
    </main>
  );
}