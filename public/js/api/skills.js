import { request } from "./request.js"

export const getSkills = async () => (await request("skills")).skills || []

export const addSkill = (skill) => request("skills", { method: "POST", body: skill })

export const updateSkill = (skill) => request("skills", { method: "PUT", body: skill })

export const deleteSkill = (id) => request("skills", { method: "DELETE", id })
