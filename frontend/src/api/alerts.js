export async function getAlerts(low, high) {
  const query = new URLSearchParams();
  // Empty boxes are left out, so the backend uses its defaults.
  if (low !== "") query.set("low", low);
  if (high !== "") query.set("high", high);

  let response;
  try {
    response = await fetch(`/api/alerts?${query}`);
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
