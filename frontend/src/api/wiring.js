export async function getWiring(details) {
  let response;
  try {
    response = await fetch("/api/wiring", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(details),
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