// All API calls go through here. The address is worked out from this file's own
// location, so it is right no matter which folder the site is installed in.
const API_BASE = new URL("../../api/", import.meta.url)

export async function request(endpoint, { method = "GET", id, body } = {}) {
  const url = new URL(`${endpoint}_api.php`, API_BASE)
  if (id) url.searchParams.set("id", id)

  const options = { method: "GET", credentials: "same-origin" }
  if (method !== "GET") {
    // PUT and DELETE are blocked on many shared hosts, so send them as POST.
    if (method !== "POST") url.searchParams.set("_method", method)
    options.method = "POST"
    options.headers = { "Content-Type": "application/json" }
    options.body = JSON.stringify(body || {})
  }

  try {
    const res = await fetch(url, options)
    const text = await res.text()
    let data
    try {
      data = JSON.parse(text)
    } catch {
      console.error(`Unexpected response from ${url} (HTTP ${res.status}):`, text.slice(0, 300))
      return { status: "error", message: `The server sent an unexpected response (HTTP ${res.status}).` }
    }
    if (res.status === 401 && endpoint !== "auth") {
      document.dispatchEvent(new CustomEvent("session-expired"))
    }
    return data
  } catch (err) {
    console.error("Request failed:", err)
    return { status: "error", message: "Could not reach the server. Check your connection." }
  }
}
