const BASE = "http://localhost:5000/api";

export async function api(path, method = "GET", body) {
  const token = localStorage.getItem("token");
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("We couldn't reach the server. Please try again.");
  }
  const data = await res.json();
  if (res.status === 401 && token) {
    localStorage.removeItem("token");
    window.location.reload();
  }
  if (!res.ok) throw new Error(data.message);
  return data;
}