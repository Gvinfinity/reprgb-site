// Model for Person entity
export interface Person {
  id: string;
  name: string;
  color: string;
  birthday: string; // ISO 8601 date string
  isHousemate: boolean;
  sleepingMisses: number; // Count of days slept outside
  classesMisses: number; // Count of classes missed
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePersonDto {
  name: string;
  color: string;
  birthday: string;
  isHousemate: boolean;
  sleepingMisses?: number;
  classesMisses?: number;
}

export interface UpdatePersonDto {
  name?: string;
  color?: string;
  birthday?: string;
  isHousemate?: boolean;
  sleepingMisses?: number;
  classesMisses?: number;
}
