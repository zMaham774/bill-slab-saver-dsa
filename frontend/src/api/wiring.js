async function request(path = "", method = "GET", body) {
  let response;
  try {
    response = await fetch(`/api/wiring${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Check that the backend is running.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof data?.detail === "string"
        ? data.detail
        : response.status === 422
          ? "Check the values and try again."
          : "Something went wrong. Check that the backend is running.";
    throw new Error(message);
  }
  return data;
}

export const getWiring = (details) => request("", "POST", details);
export const loadForm = () => request("/saved");
export const saveForm = (saved) => request("/saved", "PUT", saved);