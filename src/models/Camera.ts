// Model for Camera entity
export interface Camera {
  id: string;
  name: string;
  streamUrl?: string;
  status: "online" | "offline" | "error";
  location?: string;
  lastUpdate?: string;
}

export interface CameraStream {
  id: string;
  url: string;
  isLive: boolean;
}
