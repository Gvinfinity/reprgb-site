import { api } from './api';
import { Quote, CreateQuoteDto, UpdateQuoteDto } from '../models/Quote';

const ENDPOINT = '/quotes';

export const quoteService = {
  // GET all quotes
  getAll: async (): Promise<Quote[]> => {
    const response = await api.get<Quote[]>(ENDPOINT);
    return response.data;
  },

  // GET quote by ID
  getById: async (id: string): Promise<Quote> => {
    const response = await api.get<Quote>(`${ENDPOINT}/${id}`);
    return response.data;
  },

  // CREATE new quote
  create: async (data: CreateQuoteDto): Promise<Quote> => {
    const response = await api.post<Quote>(ENDPOINT, data);
    return response.data;
  },

  // UPDATE quote
  update: async (id: string, data: UpdateQuoteDto): Promise<Quote> => {
    const response = await api.put<Quote>(`${ENDPOINT}/${id}`, data);
    return response.data;
  },

  // DELETE quote
  delete: async (id: string): Promise<void> => {
    await api.delete(`${ENDPOINT}/${id}`);
  },

  // GET random quote
  getRandom: async (): Promise<Quote> => {
    const response = await api.get<Quote>(`${ENDPOINT}/random`);
    return response.data;
  },
};
