import axios from "axios";
import { api } from "./api";
export interface AuthUser {
  id: string;
  name: string;
  role: "resident" | "admin";
  residentId?: string | null;
}
export interface LoginInput {
  email: string;
  password: string;
}
export interface RegistrationInput extends LoginInput {
  name: string;
  token: string;
}
const authApi = axios.create({ baseURL: "/api/auth", withCredentials: true });
export const authService = {
  async login(input: LoginInput) {
    await authApi.post("/sign-in/email", input);
    return (await api.get<AuthUser>("/me")).data;
  },
  async register(input: RegistrationInput) {
    await api.post("/register", input);
  },
  async logout() {
    await authApi.post("/sign-out", {});
  },
};
