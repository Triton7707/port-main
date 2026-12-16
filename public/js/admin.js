import { login, logout, checkAuth } from "./api/auth.js"
import { getProfile, updateProfile } from "./api/profile.js"
import { getSkills, addSkill, updateSkill, deleteSkill } from "./api/skills.js"
import { getProjects, addProject, updateProject, deleteProject } from "./api/projects.js"
import { getEducation, addEducation, updateEducation, deleteEducation } from "./api/education.js"
import { getHobbies, addHobby, updateHobby, deleteHobby } from "./api/hobbies.js"

let currentUser = null
let currentTab = "profile"
let profileData = null

document.addEventListener("DOMContentLoaded", async () => {
  const isLoggedIn = await checkAuth()
  if (isLoggedIn) {
    currentUser = "admin"
    renderDashboard()
  } else {
    renderLoginForm()
  }
})

function renderLoginForm() {
  const app = document.getElementById("app")
  const template = document.getElementById("loginTemplate")
  app.innerHTML = ""
  app.appendChild(template.content.cloneNode(true))

  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault()
    const username = document.getElementById("username").value
    const password = document.getElementById("password").value
    const errorMsg = document.getElementById("errorMsg")

    const result = await login(username, password)
    if (result.logged_in) {
      currentUser = "admin"
      renderDashboard()
    } else {
      errorMsg.textContent = result.message || "Invalid credentials"
    }
  })
}

function renderDashboard() {
  const app = document.getElementById("app")
  const template = document.getElementById("dashboardTemplate")
  app.innerHTML = ""
  app.appendChild(template.content.cloneNode(true))

  // Tab switching
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      document
        .querySelectorAll(".tab-btn")
        .forEach((b) => b.classList.remove("active", "border-cyan-500", "text-cyan-400"))
      const button = e.currentTarget
      button.classList.add("active", "border-cyan-500", "text-cyan-400")
      currentTab = button.dataset.tab
      renderTabContent()
    })
  })

  // Logout with confirmation
  document.getElementById("logoutBtn").addEventListener("click", async () => {
    if (confirm("Are you sure you want to logout?")) {
      await logout()
      renderLoginForm()
    }
  })

  renderTabContent()
}

async function renderTabContent() {
  const content = document.getElementById("tabContent")

  if (currentTab === "profile") {
    const template = document.getElementById("profileTemplate")
    content.innerHTML = ""
    content.appendChild(template.content.cloneNode(true))
    await renderProfileTab()
  } else if (currentTab === "skills") {
    const template = document.getElementById("skillsTemplate")
    content.innerHTML = ""
    content.appendChild(template.content.cloneNode(true))
    await renderSkillsTab()
  } else if (currentTab === "projects") {
    const template = document.getElementById("projectsTemplate")
    content.innerHTML = ""
    content.appendChild(template.content.cloneNode(true))
    await renderProjectsTab()
  } else if (currentTab === "education") {
    const template = document.getElementById("educationTemplate")
    content.innerHTML = ""
    content.appendChild(template.content.cloneNode(true))
    await renderEducationTab()
  } else if (currentTab === "hobbies") {
    const template = document.getElementById("hobbiesTemplate")
    content.innerHTML = ""
    content.appendChild(template.content.cloneNode(true))
    await renderHobbiesTab()
  }
}

async function renderProfileTab() {
  profileData = await getProfile(1)

  if (profileData?.profile_image) {
    document.getElementById("imagePreview").innerHTML =
      `<img src="${profileData.profile_image}" alt="Profile" class="w-full h-full object-cover">`
  }

  document.getElementById("full_name").value = profileData?.full_name || ""
  document.getElementById("title").value = profileData?.title || ""
  document.getElementById("email").value = profileData?.email || ""
  document.getElementById("phone").value = profileData?.phone || ""
  document.getElementById("bio").value = profileData?.bio || ""
  document.getElementById("profile_image").value = profileData?.profile_image || ""

  const imageUploadInput = document.getElementById("imageUpload")
  const profileImageInput = document.getElementById("profile_image")
  const imagePreview = document.getElementById("imagePreview")

  imageUploadInput.addEventListener("change", (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const base64 = event.target.result
        profileImageInput.value = base64
        imagePreview.innerHTML = `<img src="${base64}" alt="Profile" class="w-full h-full object-cover">`
      }
      reader.readAsDataURL(file)
    }
  })

  profileImageInput.addEventListener("change", (e) => {
    if (e.target.value) {
      imagePreview.innerHTML = `<img src="${e.target.value}" alt="Profile" class="w-full h-full object-cover">`
    }
  })

  document.getElementById("profileFormEl").addEventListener("submit", async (e) => {
    e.preventDefault()
    const updated = await updateProfile({
      id: 1,
      full_name: document.getElementById("full_name").value,
      title: document.getElementById("title").value,
      email: document.getElementById("email").value,
      phone: document.getElementById("phone").value,
      bio: document.getElementById("bio").value,
      profile_image: document.getElementById("profile_image").value,
    })
    const msg = document.getElementById("profileMsg")
    msg.textContent = updated.message || "Updated successfully!"
    msg.className = updated.status === "success" ? "text-green-400 text-sm mt-2" : "text-red-400 text-sm mt-2"
  })

  document.getElementById("cancelBtn").addEventListener("click", () => {
    document.getElementById("profileFormEl").reset()
    document.getElementById("full_name").value = profileData?.full_name || ""
    document.getElementById("title").value = profileData?.title || ""
    document.getElementById("email").value = profileData?.email || ""
    document.getElementById("phone").value = profileData?.phone || ""
    document.getElementById("bio").value = profileData?.bio || ""
    document.getElementById("profile_image").value = profileData?.profile_image || ""
    imagePreview.innerHTML = profileData?.profile_image
      ? `<img src="${profileData.profile_image}" alt="Profile" class="w-full h-full object-cover">`
      : `<span class="text-slate-500 text-sm">No image</span>`
  })
}

async function renderSkillsTab() {
  const skills = await getSkills()
  document.getElementById("skillCount").textContent = skills.length

  const skillsList = document.getElementById("skillsList")
  skillsList.innerHTML = ""

  if (skills.length === 0) {
    skillsList.innerHTML = `<p class="text-slate-400 text-sm">No skills added yet</p>`
  } else {
    skills.forEach((skill) => {
      const skillEl = document.createElement("div")
      skillEl.className = "skill-item flex justify-between items-center p-3 bg-slate-800 rounded hover:bg-slate-750 transition"
      skillEl.dataset.id = skill.id
      skillEl.innerHTML = `
        <div>
          <p class="font-medium">${skill.skill_name}</p>
          <p class="text-sm text-slate-400">${skill.proficiency_level}</p>
        </div>
        <div class="flex gap-2">
          <button class="edit-skill px-3 py-1 bg-cyan-500 hover:bg-cyan-600 text-slate-900 rounded text-sm" data-id="${skill.id}">Edit</button>
          <button class="delete-skill px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm" data-id="${skill.id}">Delete</button>
        </div>
      `
      skillsList.appendChild(skillEl)
    })

    document.querySelectorAll(".delete-skill").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const skillId = e.target.dataset.id
        if (confirm("Delete this skill?")) {
          await deleteSkill(skillId)
          renderSkillsTab()
        }
      })
    })

    document.querySelectorAll('.edit-skill').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id
        const skill = skills.find((s) => s.id == id)
        const el = e.target.closest('.skill-item')
        if (!skill || !el) return

        el.innerHTML = `
          <div class="flex-1 grid grid-cols-3 gap-2">
            <input class="edit-skill-name px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${skill.skill_name}">
            <input class="edit-skill-level px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${skill.proficiency_level}">
            <input class="edit-skill-cat px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${skill.category || ''}">
          </div>
          <div class="flex gap-2">
            <button class="save-skill px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm">Save</button>
            <button class="cancel-skill px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm">Cancel</button>
          </div>
        `

        el.querySelector('.save-skill').addEventListener('click', async () => {
          const updated = {
            id: id,
            skill_name: el.querySelector('.edit-skill-name').value.trim(),
            proficiency_level: el.querySelector('.edit-skill-level').value.trim(),
            category: el.querySelector('.edit-skill-cat').value.trim(),
          }
          const res = await updateSkill(updated)
          if (res.status === 'success') {
            renderSkillsTab()
          } else {
            alert(res.message || 'Failed to update skill')
          }
        })

        el.querySelector('.cancel-skill').addEventListener('click', () => renderSkillsTab())
      })
    })
  }

  const addSkillForm = document.getElementById("addSkillForm")
  if (addSkillForm) {
    addSkillForm.onsubmit = async (e) => {
      e.preventDefault()
      const result = await addSkill({
        skill_name: document.getElementById("skill_name").value,
        proficiency_level: document.getElementById("proficiency_level").value,
        category: document.getElementById("category").value || "Technical",
      })
      document.getElementById("skillMsg").textContent = result.message || "Skill added!"
      document.getElementById("skillMsg").className =
        result.status === "success" ? "text-green-400 text-sm mt-2" : "text-red-400 text-sm mt-2"
      if (result.status === "success") {
        addSkillForm.reset()
        setTimeout(() => renderSkillsTab(), 1000)
      }
    }
  }
}

async function renderProjectsTab() {
  const projects = await getProjects()
  document.getElementById("projectCount").textContent = projects.length

  const projectsList = document.getElementById("projectsList")
  projectsList.innerHTML = ""

  if (projects.length === 0) {
    projectsList.innerHTML = `<p class="text-slate-400 text-sm">No projects added yet</p>`
  } else {
    projects.forEach((project) => {
      const projectEl = document.createElement("div")
      projectEl.className = "project-item p-4 bg-slate-800 rounded hover:bg-slate-750 transition"
      projectEl.dataset.id = project.id
      projectEl.innerHTML = `
        <div class="flex justify-between items-start mb-2">
          <div class="flex-1">
            <p class="font-medium text-white">${project.title}</p>
            <p class="text-sm text-slate-400">${project.description || "No description"}</p>
            <p class="text-xs text-slate-500 mt-1">${project.tech_stack || "No tech stack"}</p>
            ${project.link ? `<a href="${project.link}" target="_blank" class="text-cyan-400 hover:text-cyan-300 text-sm inline-block mt-2">View Project →</a>` : ""}
          </div>
          <div class="flex gap-2">
            <button class="edit-project px-3 py-1 bg-cyan-500 hover:bg-cyan-600 text-slate-900 rounded text-sm" data-id="${project.id}">Edit</button>
            <button class="delete-project px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm" data-id="${project.id}">Delete</button>
          </div>
        </div>
      `
      projectsList.appendChild(projectEl)
    })

    document.querySelectorAll(".delete-project").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const projectId = e.target.dataset.id
        if (confirm("Delete this project?")) {
          await deleteProject(projectId)
          renderProjectsTab()
        }
      })
    })

    document.querySelectorAll('.edit-project').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id
        const project = projects.find((p) => p.id == id)
        const el = e.target.closest('.project-item')
        if (!project || !el) return

        el.innerHTML = `
          <div class="grid grid-cols-1 gap-2">
            <input class="edit-proj-title px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${project.title}">
            <textarea class="edit-proj-desc px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white">${project.description || ''}</textarea>
            <input class="edit-proj-tech px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${project.tech_stack || ''}">
            <input class="edit-proj-link px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${project.link || ''}">
          </div>
          <div class="flex gap-2 mt-2">
            <button class="save-project px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm">Save</button>
            <button class="cancel-project px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm">Cancel</button>
          </div>
        `

        el.querySelector('.save-project').addEventListener('click', async () => {
          const updated = {
            id: id,
            title: el.querySelector('.edit-proj-title').value.trim(),
            description: el.querySelector('.edit-proj-desc').value.trim(),
            tech_stack: el.querySelector('.edit-proj-tech').value.trim(),
            link: el.querySelector('.edit-proj-link').value.trim(),
          }
          const res = await updateProject(updated)
          if (res.status === 'success') {
            renderProjectsTab()
          } else {
            alert(res.message || 'Failed to update project')
          }
        })

        el.querySelector('.cancel-project').addEventListener('click', () => renderProjectsTab())
      })
    })
  }

  const addProjectForm = document.getElementById("addProjectForm")
  if (addProjectForm) {
    addProjectForm.onsubmit = async (e) => {
      e.preventDefault()
      const result = await addProject({
        title: document.getElementById("proj_title").value,
        description: document.getElementById("proj_description").value,
        tech_stack: document.getElementById("proj_tech_stack").value,
        link: document.getElementById("proj_link").value,
        project_date: new Date().toISOString().split("T")[0],
      })
      document.getElementById("projectMsg").textContent = result.message || "Project added!"
      document.getElementById("projectMsg").className =
        result.status === "success" ? "text-green-400 text-sm mt-2" : "text-red-400 text-sm mt-2"
      if (result.status === "success") {
        addProjectForm.reset()
        setTimeout(() => renderProjectsTab(), 1000)
      }
    }
  }
}

// --- EDUCATION TAB ---
async function renderEducationTab() {
  const education = await getEducation()
  document.getElementById("educationCount").textContent = education.length

  const educationList = document.getElementById("educationList")
  educationList.innerHTML = ""

  if (education.length === 0) {
    educationList.innerHTML = `<p class="text-slate-400 text-sm">No education entries yet</p>`
  } else {
    education.forEach((edu) => {
      const eduEl = document.createElement("div")
      eduEl.className = "education-item p-4 bg-slate-800 rounded hover:bg-slate-750 transition"
      eduEl.dataset.id = edu.id
      eduEl.innerHTML = `
        <div class="flex justify-between items-start mb-2">
          <div class="flex-1">
            <p class="font-medium text-white">${edu.institution} — ${edu.degree || ''}</p>
            <p class="text-sm text-slate-400">${edu.field_of_study || ''}</p>
            <p class="text-xs text-slate-500 mt-1">${edu.start_date || ''}${edu.end_date ? ' — ' + edu.end_date : ''}</p>
            <p class="text-sm text-slate-300 mt-2">${edu.description || ''}</p>
          </div>
          <div class="flex gap-2">
            <button class="edit-education px-3 py-1 bg-cyan-500 hover:bg-cyan-600 text-slate-900 rounded text-sm" data-id="${edu.id}">Edit</button>
            <button class="delete-education px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm" data-id="${edu.id}">Delete</button>
          </div>
        </div>
      `
      educationList.appendChild(eduEl)
    })

    document.querySelectorAll(".delete-education").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const id = e.target.dataset.id
        if (confirm("Delete this education entry?")) {
          await deleteEducation(id)
          renderEducationTab()
        }
      })
    })

    document.querySelectorAll('.edit-education').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id
        const edu = education.find((ed) => ed.id == id)
        const el = e.target.closest('.education-item')
        if (!edu || !el) return

        el.innerHTML = `
          <div class="grid grid-cols-1 gap-2">
            <input class="edit-edu-institution px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${edu.institution}">
            <input class="edit-edu-degree px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${edu.degree || ''}">
            <input class="edit-edu-field px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${edu.field_of_study || ''}">
            <div class="grid grid-cols-2 gap-2">
              <input type="date" class="edit-edu-start px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${edu.start_date || ''}">
              <input type="date" class="edit-edu-end px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${edu.end_date || ''}">
            </div>
            <textarea class="edit-edu-desc px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white">${edu.description || ''}</textarea>
          </div>
          <div class="flex gap-2 mt-2">
            <button class="save-education px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm">Save</button>
            <button class="cancel-education px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm">Cancel</button>
          </div>
        `

        el.querySelector('.save-education').addEventListener('click', async () => {
          const updated = {
            id: id,
            institution: el.querySelector('.edit-edu-institution').value.trim(),
            degree: el.querySelector('.edit-edu-degree').value.trim(),
            field_of_study: el.querySelector('.edit-edu-field').value.trim(),
            start_date: el.querySelector('.edit-edu-start').value || null,
            end_date: el.querySelector('.edit-edu-end').value || null,
            description: el.querySelector('.edit-edu-desc').value.trim(),
          }
          const res = await updateEducation(updated)
          if (res.status === 'success') {
            renderEducationTab()
          } else {
            alert(res.message || 'Failed to update education')
          }
        })

        el.querySelector('.cancel-education').addEventListener('click', () => renderEducationTab())
      })
    })
  }

  const addEducationForm = document.getElementById("addEducationForm")
  if (addEducationForm) {
    addEducationForm.onsubmit = async (e) => {
      e.preventDefault()
      const result = await addEducation({
        institution: document.getElementById("edu_institution").value,
        degree: document.getElementById("edu_degree").value,
        field_of_study: document.getElementById("edu_field").value,
        start_date: document.getElementById("edu_start").value || null,
        end_date: document.getElementById("edu_end").value || null,
        description: document.getElementById("edu_description").value,
      })
      document.getElementById("educationMsg").textContent = result.message || "Education added!"
      document.getElementById("educationMsg").className =
        result.status === "success" ? "text-green-400 text-sm mt-2" : "text-red-400 text-sm mt-2"
      if (result.status === "success") {
        addEducationForm.reset()
        setTimeout(() => renderEducationTab(), 1000)
      }
    }
  }
}

  // --- HOBBIES TAB ---
async function renderHobbiesTab() {
  const hobbies = await getHobbies()
  document.getElementById("hobbyCount").textContent = hobbies.length

  const hobbiesList = document.getElementById("hobbiesList")
  hobbiesList.innerHTML = ""

  if (hobbies.length === 0) {
    hobbiesList.innerHTML = `<p class="text-slate-400 text-sm">No hobbies added yet</p>`
  } else {
    hobbies.forEach((hobby) => {
      const hEl = document.createElement("div")
      hEl.className = "hobby-item flex justify-between items-center p-3 bg-slate-800 rounded hover:bg-slate-750 transition"
      hEl.dataset.id = hobby.id
      hEl.innerHTML = `
        <div>
          <p class="font-medium">${hobby.hobby_name}</p>
          <p class="text-sm text-slate-400">${hobby.description || ''}</p>
        </div>
        <div class="flex gap-2">
          <button class="edit-hobby px-3 py-1 bg-cyan-500 hover:bg-cyan-600 text-slate-900 rounded text-sm" data-id="${hobby.id}">Edit</button>
          <button class="delete-hobby px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm" data-id="${hobby.id}">Delete</button>
        </div>
      `
      hobbiesList.appendChild(hEl)
    })

    document.querySelectorAll(".delete-hobby").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const id = e.target.dataset.id
        if (confirm("Delete this hobby?")) {
          await deleteHobby(id)
          renderHobbiesTab()
        }
      })
    })

    document.querySelectorAll('.edit-hobby').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id
        const hobby = hobbies.find((h) => h.id == id)
        const el = e.target.closest('.hobby-item')
        if (!hobby || !el) return

        el.innerHTML = `
          <div class="flex-1 grid grid-cols-1 gap-2">
            <input class="edit-hobby-name px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white" value="${hobby.hobby_name}">
            <textarea class="edit-hobby-desc px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white">${hobby.description || ''}</textarea>
          </div>
          <div class="flex gap-2">
            <button class="save-hobby px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm">Save</button>
            <button class="cancel-hobby px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm">Cancel</button>
          </div>
        `

        el.querySelector('.save-hobby').addEventListener('click', async () => {
          const updated = {
            id: id,
            hobby_name: el.querySelector('.edit-hobby-name').value.trim(),
            description: el.querySelector('.edit-hobby-desc').value.trim(),
          }
          const res = await updateHobby(updated)
          if (res.status === 'success') {
            renderHobbiesTab()
          } else {
            alert(res.message || 'Failed to update hobby')
          }
        })

        el.querySelector('.cancel-hobby').addEventListener('click', () => renderHobbiesTab())
      })
    })
  }

  const addHobbyForm = document.getElementById("addHobbyForm")
  if (addHobbyForm) {
    addHobbyForm.onsubmit = async (e) => {
      e.preventDefault()
      const result = await addHobby({
        hobby_name: document.getElementById("hobby_name").value,
        description: document.getElementById("hobby_description").value,
      })
      console.log("addHobby result:", result)
      document.getElementById("hobbyMsg").textContent = result.message || "Hobby added!"
      document.getElementById("hobbyMsg").className =
        result.status === "success" ? "text-green-400 text-sm mt-2" : "text-red-400 text-sm mt-2"
      if (result.status === "success") {
        addHobbyForm.reset()
        setTimeout(() => renderHobbiesTab(), 1000)
      }
    }
  }
}

