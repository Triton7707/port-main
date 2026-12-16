import { request } from "./request.js"

export const getHobbies = async () => (await request("hobbies")).hobbies || []

export const addHobby = (hobby) => request("hobbies", { method: "POST", body: hobby })

export const updateHobby = (hobby) => request("hobbies", { method: "PUT", body: hobby })

export const deleteHobby = (id) => request("hobbies", { method: "DELETE", id })
