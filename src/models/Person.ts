// Model for Person entity
export interface Person {
  id: string;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePersonDto {
  name: string;
  email: string;
  phone?: string;
  department?: string;
}

export interface UpdatePersonDto {
  name?: string;
  email?: string;
  phone?: string;
  department?: string;
}
