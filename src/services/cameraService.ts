import { api } from "./api";
import type { Camera } from "../models/Camera";

export const cameraService = {
  async getAll(): Promise<Camera[]> {
    return (await api.get<Camera[]>("/cameras")).data;
  },
  mseUrl(id: string): URL {
    const url = new URL(
      "/api/v1/cameras/" + encodeURIComponent(id) + "/mse",
      window.location.origin,
    );
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    return url;
  },
};
