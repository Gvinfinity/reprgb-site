import { api } from './api';
import { Leaderboard, CreateLeaderboardDto, UpdateLeaderboardDto } from '../models/Leaderboard';

const ENDPOINT = '/leaderboards';

export const leaderboardService = {
  // GET all leaderboards
  getAll: async (): Promise<Leaderboard[]> => {
    const response = await api.get<Leaderboard[]>(ENDPOINT);
    return response.data;
  },

  // GET leaderboard by ID
  getById: async (id: number): Promise<Leaderboard> => {
    const response = await api.get<Leaderboard>(`${ENDPOINT}/${id}`);
    return response.data;
  },

  // GET all leaderboards for a specific person
  getByPersonId: async (personId: string): Promise<Leaderboard[]> => {
    const response = await api.get<Leaderboard[]>(`${ENDPOINT}/person/${personId}`);
    return response.data;
  },

  // CREATE new leaderboard
  create: async (data: CreateLeaderboardDto): Promise<Leaderboard> => {
    const response = await api.post<Leaderboard>(ENDPOINT, data);
    return response.data;
  },

  // UPDATE leaderboard
  update: async (id: number, data: UpdateLeaderboardDto): Promise<Leaderboard> => {
    const response = await api.put<Leaderboard>(`${ENDPOINT}/${id}`, data);
    return response.data;
  },

  // DELETE leaderboard
  delete: async (id: number): Promise<void> => {
    await api.delete(`${ENDPOINT}/${id}`);
  },
};
