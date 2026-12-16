import { getProfile } from "./api/profile.js"
import { getSkills } from "./api/skills.js"
import { getProjects } from "./api/projects.js"
import { getHobbies } from "./api/hobbies.js"
import { getEducation } from "./api/education.js"

document.addEventListener("DOMContentLoaded", async () => {
  // --- PROFILE ---
  try {
    console.log(" Loading profile data...")
    const profile = await getProfile(1)
    console.log("Profile loaded:", profile)
    if (profile) {
      const imgEl = document.getElementById("profile-image")
      const nameEl = document.getElementById("profile-name")
      const titleEl = document.getElementById("profile-title")
      const bioEl = document.getElementById("profile-bio")
      const emailEl = document.getElementById("profile-email")
      const phoneEl = document.getElementById("profile-phone")

      if (imgEl && profile.profile_image) imgEl.src = profile.profile_image
      if (nameEl && profile.full_name) nameEl.textContent = profile.full_name
      if (titleEl && profile.title) titleEl.textContent = profile.title
      if (bioEl && profile.bio) bioEl.textContent = profile.bio
      if (emailEl && profile.email) emailEl.textContent = profile.email
      if (phoneEl && profile.phone) phoneEl.textContent = profile.phone
    }
  } catch (err) {
    console.error("Error populating profile UI:", err)
  }

  // --- SKILLS ---
  console.log(" Loading skills data...")
  const skills = await getSkills()
  const skillsList = document.getElementById("skills-list")
  if (skillsList && skills.length > 0) {
    skillsList.innerHTML = skills
      .map(
        (s) =>
          `<li class="skill-card"><span>${s.skill_name}</span><small>${s.proficiency_level}</small></li>`,
      )
      .join("")
  }

  // --- EDUCATION ---
  console.log(" Loading education data...")
  const education = await getEducation()
  const eduList = document.getElementById("education-list")
  if (eduList && education.length > 0) {
    eduList.innerHTML = education
      .map(
        (e) => `
      <div class="education-card">
        <h4>${e.institution}</h4>
        <p class="education-degree">${e.degree || ''}${e.field_of_study ? ` — ${e.field_of_study}` : ''}</p>
        <p class="education-date">${e.start_date || ''}${e.end_date ? ' — ' + e.end_date : ''}</p>
        <p class="education-description">${e.description || ''}</p>
      </div>
    `,
      )
      .join("")
  }

  // --- HOBBIES ---
  console.log(" Loading hobbies data...")
  const hobbies = await getHobbies()
  const hobbiesList = document.getElementById("hobbies-list")
  if (hobbiesList && hobbies.length > 0) {
    hobbiesList.innerHTML = hobbies.map((h) => `<li>${h.hobby_name}</li>`).join("")
  }

  // --- PROJECTS ---
  console.log(" Loading projects data...")
  const projects = await getProjects()
  const container = document.getElementById("projects-container")
  if (container && projects.length > 0) {
    container.innerHTML = projects
      .map(
        (p) => `
      <div class="project-card">
        <h3>${p.title}</h3>
        <p>${p.description || "No description"}</p>
        <div class="project-tags">
          ${
            p.tech_stack
              ? p.tech_stack
                  .split(",")
                  .map(
                    (tech) =>
                      `<span>${tech.trim()}</span>`,
                  )
                  .join("")
              : ""
          }
        </div>
        ${p.link ? `<a href="${p.link}" target="_blank">View Project →</a>` : ""}
      </div>
    `,
      )
      .join("")
  }
})
