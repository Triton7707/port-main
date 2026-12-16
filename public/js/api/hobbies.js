const API_HOBBIES = "../api/hobbies_api.php"

export async function getHobbies() {
  try {
    const res = await fetch(API_HOBBIES)
    const data = await res.json()
    return data.hobbies || []
  } catch (err) {
    console.error("Error fetching hobbies:", err)
    return []
  }
}

export async function addHobby(hobbyData) {
  try {
    const res = await fetch(API_HOBBIES, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hobbyData),
    })
    return await res.json()
  } catch (err) {
    console.error("Error adding hobby:", err)
    return { status: "error", message: "Failed to add hobby" }
  }
}

export async function deleteHobby(id) {
  try {
    const res = await fetch(`${API_HOBBIES}?id=${id}`, { method: "DELETE" })
    return await res.json()
  } catch (err) {
    console.error("Error deleting hobby:", err)
    return { status: "error", message: "Failed to delete hobby" }
  }
}

export async function updateHobby(hobbyData) {
  try {
    const res = await fetch(API_HOBBIES, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hobbyData),
    })
    return await res.json()
  } catch (err) {
    console.error("Error updating hobby:", err)
    return { status: "error", message: "Failed to update hobby" }
  }
}