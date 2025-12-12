// Model for Person entity matching API spec
export interface Person {
  id: string;
  name: string;
  dateOfBirth: string; // ISO 8601 date string
  color?: string;
  isHousemate: boolean;
}

export interface CreatePersonDto {
  id: string;
  name: string;
  dateOfBirth: string;
  color?: string;
  isHousemate?: boolean;
}

export interface UpdatePersonDto {
  name?: string;
  dateOfBirth?: string;
  color?: string | null;
  isHousemate?: boolean;
}
