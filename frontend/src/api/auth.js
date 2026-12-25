async function request(path, body, method = body ? "POST" : "GET") {
  let response;
  try {
    response = await fetch(`/api/auth/${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Check that the backend is running.");
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof data?.detail === "string"
        ? data.detail
        : response.status === 422
          ? "Check your details and try again."
          : "Can't reach the server. Check that the backend is running.";
    throw new Error(message);
  }
  return data;
}

export const getMe = () => request("me");
export const signUp = (details) => request("signup", details);
export const logIn = (details) => request("login", details);
export const logOut = () => request("logout", undefined, "POST");
