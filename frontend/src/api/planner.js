async function request(path = "", method = "GET", body) {
  let response;
  try {
    response = await fetch(`/api/planner${path}`, {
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

export const getPlanner = () => request();
export const setLimit = (monthly_units) => request("/limit", "PUT", { monthly_units });
export const addAppliance = (data) => request("/appliances", "POST", data);
export const updateAppliance = (id, data) => request(`/appliances/${id}`, "PUT", data);
export const removeAppliance = (id) => request(`/appliances/${id}`, "DELETE");
export const undo = () => request("/undo", "POST");
export const checkRequests = (requests) => request("/requests", "POST", { requests });
