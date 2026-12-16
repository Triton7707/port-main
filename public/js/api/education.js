const API_EDU = "../api/education_api.php"

export async function getEducation() {
  try {
    const res = await fetch(API_EDU)
    const data = await res.json()
    return data.educations || []
  } catch (err) {
    console.error("Error fetching education:", err)
    return []
  }
}

export async function addEducation(eduData) {
  try {
    const res = await fetch(API_EDU, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eduData),
    })
    return await res.json()
  } catch (err) {
    console.error("Error adding education:", err)
    return { status: "error", message: "Failed to add education" }
  }
}

export async function deleteEducation(id) {
  try {
    const res = await fetch(`${API_EDU}?id=${id}`, { method: "DELETE" })
    return await res.json()
  } catch (err) {
    console.error("Error deleting education:", err)
    return { status: "error", message: "Failed to delete education" }
  }
}

export async function updateEducation(eduData) {
  try {
    const res = await fetch(API_EDU, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eduData),
    })
    return await res.json()
  } catch (err) {
    console.error("Error updating education:", err)
    return { status: "error", message: "Failed to update education" }
  }
}