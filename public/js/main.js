import { getProfile } from "./api/profile.js"
import { getSkills } from "./api/skills.js"
import { getProjects } from "./api/projects.js"
import { getHobbies } from "./api/hobbies.js"
import { getEducation } from "./api/education.js"
import { esc, safeLink, monthYear } from "./utils.js"

const byId = (id) => document.getElementById(id)

function showProfile(profile) {
  if (!profile) {
    byId("profile-bio").textContent = "The portfolio could not be loaded right now. Please try again later."
    return
  }
  document.title = `${profile.full_name} | ${profile.title}`
  byId("profile-name").textContent = profile.full_name
  byId("profile-title").textContent = profile.title
  byId("profile-bio").textContent = profile.bio || ""

  if (profile.email) {
    byId("profile-email").textContent = profile.email
    byId("profile-email").href = `mailto:${profile.email}`
    byId("contact-button").href = `mailto:${profile.email}`
    byId("email-row").hidden = false
    byId("contact-button").hidden = false
  }
  if (profile.phone) {
    byId("profile-phone").textContent = profile.phone
    byId("profile-phone").href = `tel:${profile.phone.replace(/[^\d+]/g, "")}`
    byId("phone-row").hidden = false
  }
  if (profile.profile_image) {
    const img = byId("profile-image")
    img.addEventListener("error", () => (img.src = "placeholder-user.jpg"), { once: true })
    img.src = profile.profile_image
    img.alt = profile.full_name
  }
}

const splitList = (text) => (text || "").split(",").map((part) => part.trim()).filter(Boolean)

// Sections without content stay hidden, together with their menu link.
function showSection(name, listId, items, toHtml) {
  if (items.length === 0) return
  byId(listId).innerHTML = items.map(toHtml).join("")
  byId(`${name}-section`).hidden = false
  document.querySelector(`.site-nav a[href="#${name}-section"]`).hidden = false
}

// One card per category, in the order the categories were first added.
// "PHP, Python" typed as one entry becomes two tags.
function groupSkills(skills) {
  const groups = new Map()
  for (const skill of [...skills].sort((a, b) => a.id - b.id)) {
    const category = (skill.category || "Technical").trim()
    const key = category.toLowerCase()
    if (!groups.has(key)) groups.set(key, { category, names: [] })
    groups.get(key).names.push(...splitList(skill.skill_name))
  }
  return [...groups.values()]
}

const skillCard = (group) => `
  <div class="skill-card">
    <h3>${esc(group.category)}</h3>
    <ul class="skill-tags">${group.names.map((name) => `<li>${esc(name)}</li>`).join("")}</ul>
  </div>`

const educationCard = (e) => {
  const course = [e.degree, e.field_of_study].filter(Boolean).map(esc).join(" — ")
  const dates = [monthYear(e.start_date), monthYear(e.end_date) || (e.start_date ? "Present" : "")]
  return `
    <div class="education-card">
      <h3>${esc(e.institution)}</h3>
      <p class="education-degree">${course}</p>
      <p class="education-date">${dates.filter(Boolean).join(" – ")}</p>
      <p class="education-description">${esc(e.description)}</p>
    </div>`
}

const hobbyItem = (h) =>
  `<li><strong>${esc(h.hobby_name)}</strong>${h.description ? `<span>${esc(h.description)}</span>` : ""}</li>`

const projectCard = (p) => {
  const tags = splitList(p.tech_stack)
  return `
    <div class="project-card">
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.description)}</p>
      <div class="project-tags">${tags.map((tag) => `<span>${esc(tag)}</span>`).join("")}</div>
      ${safeLink(p.link) ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">View project →</a>` : ""}
    </div>`
}

getProfile().then(showProfile)
getSkills().then((items) => showSection("skills", "skills-list", groupSkills(items), skillCard))
getEducation().then((items) => showSection("education", "education-list", items, educationCard))
getHobbies().then((items) => showSection("hobbies", "hobbies-list", items, hobbyItem))
getProjects().then((items) => showSection("projects", "projects-container", items, projectCard))
