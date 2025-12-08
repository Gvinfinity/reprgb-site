// Model for Quote entity
export interface Quote {
  id: string;
  text: string;
  author: string;
  date?: string;
}

export interface CreateQuoteDto {
  text: string;
  author: string;
  date?: string;
}

export interface UpdateQuoteDto {
  text?: string;
  author?: string;
  date?: string;
}
