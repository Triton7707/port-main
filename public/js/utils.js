// Makes text from the database safe to place inside HTML and attributes.
export function esc(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  )
}

// Only web addresses become clickable links.
export function safeLink(value) {
  return /^https?:\/\//i.test(value || "") ? value : ""
}

// 2019-06-01 -> Jun 2019
export function monthYear(value) {
  if (!value) return ""
  const [year, month] = value.split("-").map(Number)
  return new Date(year, month - 1).toLocaleDateString("en", { month: "short", year: "numeric" })
}
