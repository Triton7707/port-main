import { request } from "./request.js"

export const getProfile = async () => (await request("profile")).data || null

export const updateProfile = (profile) => request("profile", { method: "PUT", body: profile })
