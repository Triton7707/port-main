import { login, logout, getSession, changeCredentials } from "./api/auth.js"
import { getProfile, updateProfile } from "./api/profile.js"
import { getSkills, addSkill, updateSkill, deleteSkill } from "./api/skills.js"
import { getProjects, addProject, updateProject, deleteProject } from "./api/projects.js"
import { getEducation, addEducation, updateEducation, deleteEducation } from "./api/education.js"
import { getHobbies, addHobby, updateHobby, deleteHobby } from "./api/hobbies.js"
import { esc, safeLink, monthYear } from "./utils.js"

const PLACEHOLDER_IMAGE = "placeholder-user.jpg"
const MAX_IMAGE_SIZE = 1600 // pixels, longest side

// The four list tabs work the same way. Only these details differ.
const sections = {
  skills: {
    title: "Skills",
    singular: "skill",
    load: getSkills,
    add: addSkill,
    update: updateSkill,
    remove: deleteSkill,
    fields: [
      { name: "category", label: "Category (the card title)", max: 50, required: true, placeholder: "Languages", suggest: true },
      { name: "skill_name", label: "Skills (comma separated)", max: 100, required: true, placeholder: "PHP, Python, Java" },
      { name: "proficiency_level", label: "Proficiency (optional, not shown on the site)", max: 50 },
    ],
    show: (s) => ({ title: s.category, meta: [s.proficiency_level], text: s.skill_name }),
  },
  projects: {
    title: "Projects",
    singular: "project",
    load: getProjects,
    add: addProject,
    update: updateProject,
    remove: deleteProject,
    fields: [
      { name: "title", label: "Title", max: 150, required: true },
      { name: "description", label: "Description", max: 5000, type: "textarea" },
      { name: "tech_stack", label: "Tech stack (comma separated)", max: 255, placeholder: "PHP, MySQL" },
      { name: "link", label: "Link", max: 247, placeholder: "https://…" },
      { name: "project_date", label: "Date", type: "date" },
    ],
    show: (p) => ({ title: p.title, meta: [monthYear(p.project_date), p.tech_stack], text: p.description, link: p.link }),
  },
  education: {
    title: "Education",
    singular: "education",
    load: getEducation,
    add: addEducation,
    update: updateEducation,
    remove: deleteEducation,
    fields: [
      { name: "institution", label: "Institution", max: 255, required: true },
      { name: "degree", label: "Degree", max: 255 },
      { name: "field_of_study", label: "Field of study", max: 255 },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "end_date", label: "End date (leave empty if ongoing)", type: "date" },
      { name: "description", label: "Description", max: 5000, type: "textarea" },
    ],
    show: (e) => ({
      title: e.institution,
      meta: [e.degree, e.field_of_study, [monthYear(e.start_date), monthYear(e.end_date)].filter(Boolean).join(" – ")],
      text: e.description,
    }),
  },
  hobbies: {
    title: "Hobbies",
    singular: "hobby",
    load: getHobbies,
    add: addHobby,
    update: updateHobby,
    remove: deleteHobby,
    fields: [
      { name: "hobby_name", label: "Hobby name", max: 150, required: true },
      { name: "description", label: "Description", max: 5000, type: "textarea" },
    ],
    show: (h) => ({ title: h.hobby_name, text: h.description }),
  },
}

const app = document.getElementById("app")
let session = null

function showTemplate(id, target) {
  target.replaceChildren(document.getElementById(id).content.cloneNode(true))
}

function showMessage(form, result, fallback) {
  const el = form.querySelector(".form-msg")
  el.textContent = result.message || fallback
  el.className = `form-msg ${result.status === "success" ? "is-success" : "is-error"}`
}

// Runs a form's save action, with the button disabled so it can't be sent twice.
async function submitForm(form, action) {
  const button = form.querySelector('[type="submit"]')
  button.disabled = true
  try {
    return await action(Object.fromEntries(new FormData(form)))
  } finally {
    button.disabled = false
  }
}

// --- LOGIN ---
function renderLogin(message) {
  session = null
  showTemplate("loginTemplate", app)
  const form = document.getElementById("loginForm")
  if (message) showMessage(form, { status: "error", message })

  form.addEventListener("submit", async (e) => {
    e.preventDefault()
    const result = await submitForm(form, (data) => login(data.username, data.password))
    if (result.logged_in) {
      session = result
      renderDashboard()
    } else {
      showMessage(form, result, "Login failed")
    }
  })
}

// --- DASHBOARD ---
function renderDashboard() {
  showTemplate("dashboardTemplate", app)
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    // Everything except Account stays locked until the default password is replaced.
    btn.disabled = session.must_change_password && btn.dataset.tab !== "account"
    btn.addEventListener("click", () => openTab(btn.dataset.tab))
  })
  document.getElementById("logoutBtn").addEventListener("click", async () => {
    await logout()
    renderLogin()
  })
  openTab(session.must_change_password ? "account" : "profile")
}

function openTab(tab) {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const active = btn.dataset.tab === tab
    btn.classList.toggle("active", active)
    if (active) btn.setAttribute("aria-current", "true")
    else btn.removeAttribute("aria-current")
  })
  // Each tab gets its own element, so a slow response can't write into another tab.
  const content = document.createElement("div")
  document.getElementById("tabContent").replaceChildren(content)

  if (tab === "profile") renderProfile(content)
  else if (tab === "account") renderAccount(content)
  else renderSection(content, sections[tab])
}

// --- PROFILE TAB ---
async function renderProfile(content) {
  let profile = await getProfile()
  showTemplate("profileTemplate", content)
  const form = content.querySelector("#profileForm")
  const preview = content.querySelector("#imagePreview")
  const upload = content.querySelector("#imageUpload")
  let uploadedImage = null

  preview.addEventListener("error", () => {
    if (!preview.src.endsWith(PLACEHOLDER_IMAGE)) preview.src = PLACEHOLDER_IMAGE
  })

  function fill() {
    for (const name of ["full_name", "title", "email", "phone", "bio", "profile_image"]) {
      form.elements[name].value = profile?.[name] || ""
    }
    upload.value = ""
    uploadedImage = null
    preview.src = profile?.profile_image || PLACEHOLDER_IMAGE
    form.querySelector(".form-msg").textContent = ""
  }
  fill()

  upload.addEventListener("change", async () => {
    if (!upload.files[0]) return
    try {
      uploadedImage = await readImage(upload.files[0])
      preview.src = uploadedImage
    } catch {
      upload.value = ""
      showMessage(form, { status: "error", message: "That file is not an image this browser can read." })
    }
  })
  form.elements.profile_image.addEventListener("change", (e) => {
    upload.value = ""
    uploadedImage = null
    preview.src = e.target.value || PLACEHOLDER_IMAGE
  })
  content.querySelector("#resetProfile").addEventListener("click", fill)

  form.addEventListener("submit", async (e) => {
    e.preventDefault()
    const result = await submitForm(form, (data) =>
      updateProfile({ ...data, profile_image: uploadedImage || data.profile_image }),
    )
    if (result.status === "success") {
      profile = result.data
      fill()
    }
    showMessage(form, result, "Could not save the profile")
  })
}

// Shrinks large photos before upload, so they stay under hosting size limits and load fast.
async function readImage(file) {
  const bitmap = await createImageBitmap(file)
  if (file.size > 500 * 1024) {
    const scale = Math.min(1, MAX_IMAGE_SIZE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext("2d")
    ctx.fillStyle = "#fff" // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/jpeg", 0.85)
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// --- SKILLS, PROJECTS, EDUCATION AND HOBBIES TABS ---
function fieldHtml(field) {
  const attributes = [
    `name="${field.name}"`,
    field.max ? `maxlength="${field.max}"` : "",
    field.placeholder ? `placeholder="${field.placeholder}"` : "",
    field.required ? "required" : "",
    field.suggest ? `list="${field.name}_list"` : "",
  ].join(" ")
  const suggestions = field.suggest ? `<datalist id="${field.name}_list"></datalist>` : ""
  return field.type === "textarea"
    ? `<label>${field.label}<textarea rows="4" ${attributes}></textarea></label>`
    : `<label>${field.label}<input type="${field.type || "text"}" ${attributes}>${suggestions}</label>`
}

function itemHtml(section, item) {
  const { title, meta = [], text, link } = section.show(item)
  const details = meta.filter(Boolean).map(esc).join(" · ")
  return `
    <article class="item">
      <div class="item-body">
        <h3>${esc(title)}</h3>
        ${details ? `<p class="item-meta">${details}</p>` : ""}
        ${text ? `<p>${esc(text)}</p>` : ""}
        ${safeLink(link) ? `<a href="${esc(link)}" target="_blank" rel="noopener">View project →</a>` : ""}
      </div>
      <div class="item-actions">
        <button type="button" class="btn btn-small" data-edit="${item.id}" aria-label="Edit ${esc(title)}">Edit</button>
        <button type="button" class="btn btn-small btn-danger" data-delete="${item.id}" aria-label="Delete ${esc(title)}">Delete</button>
      </div>
    </article>`
}

async function renderSection(content, section) {
  showTemplate("listTemplate", content)
  const form = content.querySelector("#itemForm")
  const list = content.querySelector("#itemList")
  const cancel = content.querySelector("#cancelEdit")
  let items = []
  let editingId = null

  content.querySelector("#listTitle").textContent = section.title
  content.querySelector("#formFields").innerHTML = section.fields.map(fieldHtml).join("")

  // With an item the form edits it, without one the form adds a new one.
  function setForm(item) {
    editingId = item?.id ?? null
    for (const { name } of section.fields) form.elements[name].value = item?.[name] ?? ""
    content.querySelector("#formTitle").textContent = `${item ? "Edit" : "Add"} ${section.singular}`
    form.querySelector('[type="submit"]').textContent = item ? "Save changes" : `Add ${section.singular}`
    form.querySelector(".form-msg").textContent = ""
    cancel.hidden = !item
  }

  async function refresh() {
    items = await section.load()
    content.querySelector("#itemCount").textContent = items.length
    // Offer values already in use, so the same category is easy to pick again.
    for (const { name } of section.fields.filter((field) => field.suggest)) {
      const used = [...new Set(items.map((item) => item[name]).filter(Boolean))]
      content.querySelector(`#${name}_list`).innerHTML = used.map((value) => `<option value="${esc(value)}">`).join("")
    }
    list.innerHTML = items.length
      ? items.map((item) => itemHtml(section, item)).join("")
      : `<p class="empty">Nothing here yet. Use the form to add the first one.</p>`
  }

  cancel.addEventListener("click", () => setForm(null))

  form.addEventListener("submit", async (e) => {
    e.preventDefault()
    const id = editingId
    const result = await submitForm(form, (data) => (id ? section.update({ ...data, id }) : section.add(data)))
    if (result.status === "success") {
      setForm(null)
      await refresh()
    }
    showMessage(form, result, "Could not save")
  })

  list.addEventListener("click", async (e) => {
    const { edit, delete: deleteId } = e.target.dataset
    if (edit) {
      setForm(items.find((item) => item.id == edit))
      form.scrollIntoView({ behavior: "smooth", block: "nearest" })
      form.elements[section.fields[0].name].focus({ preventScroll: true })
    } else if (deleteId) {
      const item = items.find((i) => i.id == deleteId)
      if (!confirm(`Delete "${section.show(item).title}"? This can't be undone.`)) return
      const result = await section.remove(deleteId)
      if (editingId == deleteId) setForm(null)
      await refresh()
      showMessage(form, result, "Could not delete")
    }
  })

  setForm(null)
  await refresh()
}

// --- ACCOUNT TAB ---
function renderAccount(content) {
  showTemplate("accountTemplate", content)
  const form = content.querySelector("#accountForm")
  form.elements.username.value = session.username
  content.querySelector("#accountNotice").hidden = !session.must_change_password

  form.addEventListener("submit", async (e) => {
    e.preventDefault()
    if (form.elements.new_password.value !== form.elements.repeat_password.value) {
      showMessage(form, { status: "error", message: "The new passwords don't match" })
      return
    }
    const result = await submitForm(form, changeCredentials)
    if (result.status === "success") {
      const wasLocked = session.must_change_password
      session = result
      if (wasLocked) {
        renderDashboard()
        return
      }
      form.reset()
      form.elements.username.value = session.username
    }
    showMessage(form, result, "Could not save")
  })
}

// --- START ---
document.addEventListener("session-expired", () => {
  if (session) renderLogin("Your session has expired. Please log in again.")
})

const current = await getSession()
if (current.logged_in) {
  session = current
  renderDashboard()
} else {
  renderLogin(current.status === "error" ? current.message : "")
}
