import { request } from "./request.js"

export const getEducation = async () => (await request("education")).educations || []

export const addEducation = (education) => request("education", { method: "POST", body: education })

export const updateEducation = (education) => request("education", { method: "PUT", body: education })

export const deleteEducation = (id) => request("education", { method: "DELETE", id })
