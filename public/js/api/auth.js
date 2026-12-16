import { request } from "./request.js"

export const login = (username, password) =>
  request("auth", { method: "POST", body: { action: "login", username, password } })

export const logout = () => request("auth", { method: "POST", body: { action: "logout" } })

export const getSession = () => request("auth")

export const changeCredentials = (details) =>
  request("auth", { method: "POST", body: { action: "change_password", ...details } })
