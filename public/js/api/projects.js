import { request } from "./request.js"

export const getProjects = async () => (await request("projects")).projects || []

export const addProject = (project) => request("projects", { method: "POST", body: project })

export const updateProject = (project) => request("projects", { method: "PUT", body: project })

export const deleteProject = (id) => request("projects", { method: "DELETE", id })
