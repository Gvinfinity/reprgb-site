import axios from "axios";
export const api = axios.create({ baseURL: "/api/v1", withCredentials: true });
export function apiMessage(error: unknown): string {
  if (axios.isAxiosError(error))
    return (
      error.response?.data?.error || "Não foi possível conectar ao servidor."
    );
  return error instanceof Error
    ? error.message
    : "Não foi possível concluir a operação.";
}
