import { api } from './api';
import { Camera, CameraStream } from '../models/Camera';

const ENDPOINT = '/cameras';

export const cameraService = {
  // GET all cameras
  getAll: async (): Promise<Camera[]> => {
    const response = await api.get<Camera[]>(ENDPOINT);
    return response.data;
  },

  // GET camera by ID
  getById: async (id: string): Promise<Camera> => {
    const response = await api.get<Camera>(`${ENDPOINT}/${id}`);
    return response.data;
  },

  // GET camera stream
  getStream: async (id: string): Promise<CameraStream> => {
    const response = await api.get<CameraStream>(`${ENDPOINT}/${id}/stream`);
    return response.data;
  },

  // UPDATE camera status
  updateStatus: async (id: string, status: Camera['status']): Promise<Camera> => {
    const response = await api.patch<Camera>(`${ENDPOINT}/${id}/status`, { status });
    return response.data;
  },
};
