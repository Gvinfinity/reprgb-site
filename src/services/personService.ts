import { api } from './api';
import { Person, CreatePersonDto, UpdatePersonDto } from '../models/Person';

const ENDPOINT = '/persons';

export const personService = {
  // GET all persons
  getAll: async (): Promise<Person[]> => {
    const response = await api.get<Person[]>(ENDPOINT);
    return response.data;
  },

  // GET person by ID
  getById: async (id: string): Promise<Person> => {
    const response = await api.get<Person>(`${ENDPOINT}/${id}`);
    return response.data;
  },

  // CREATE new person
  create: async (data: CreatePersonDto): Promise<Person> => {
    const response = await api.post<Person>(ENDPOINT, data);
    return response.data;
  },

  // UPDATE person
  update: async (id: string, data: UpdatePersonDto): Promise<Person> => {
    const response = await api.put<Person>(`${ENDPOINT}/${id}`, data);
    return response.data;
  },

  // DELETE person
  delete: async (id: string): Promise<void> => {
    await api.delete(`${ENDPOINT}/${id}`);
  },

  // SEARCH persons
  search: async (query: string): Promise<Person[]> => {
    const response = await api.get<Person[]>(`${ENDPOINT}/search`, {
      params: { q: query },
    });
    return response.data;
  },

  // INCREMENT sleeping misses
  incrementSleepingMisses: async (id: string): Promise<Person> => {
    const response = await api.patch<Person>(`${ENDPOINT}/${id}/sleeping-misses/increment`);
    return response.data;
  },

  // INCREMENT classes misses
  incrementClassesMisses: async (id: string): Promise<Person> => {
    const response = await api.patch<Person>(`${ENDPOINT}/${id}/classes-misses/increment`);
    return response.data;
  },

  // DECREMENT sleeping misses
  decrementSleepingMisses: async (id: string): Promise<Person> => {
    const response = await api.patch<Person>(`${ENDPOINT}/${id}/sleeping-misses/decrement`);
    return response.data;
  },

  // DECREMENT classes misses
  decrementClassesMisses: async (id: string): Promise<Person> => {
    const response = await api.patch<Person>(`${ENDPOINT}/${id}/classes-misses/decrement`);
    return response.data;
  },
};
