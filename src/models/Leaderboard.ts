// Model for Leaderboard entity matching API spec
export enum LeaderboardStyle {
  BINARY = 'BINARY',
  HEX = 'HEX',
  DECIMAL = 'DECIMAL',
  TOKIPONA = 'TOKIPONA',
  ZE = 'ZE',
}

export interface Leaderboard {
  id: number;
  semester: string; // ISO 8601 date string
  style: LeaderboardStyle;
  personId: string;
  sleepingMisses: string[]; // Array of ISO 8601 date strings
  classMisses: string[]; // Array of ISO 8601 date strings
}

export interface CreateLeaderboardDto {
  semester: string;
  style?: LeaderboardStyle;
  personId: string;
  sleepingMisses?: string[];
  classMisses?: string[];
}

export interface UpdateLeaderboardDto {
  semester?: string;
  style?: LeaderboardStyle;
  personId?: string;
  sleepingMisses?: string[];
  classMisses?: string[];
}
