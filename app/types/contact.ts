export interface ApiResponse<T> {
  succeeded: boolean;
  errors: string[] | null;
  data: T;
}

export interface PaginationMetadata {
  totalCount: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  metadata?: PaginationMetadata;
}

export interface PaginationFilter {
  pageNumber: number;
  pageSize: number;
  searchTerm?: string;
}

export interface Contact {
  id: string;
  nome: string;
  idade: number;
  telefones: Telefone[];
}

export interface Telefone {
  numero: string;
}

export interface ContactFormData {
  nome: string;
  idade: number;
  phones: string[];
}

export interface CreateContactCommand {
  nome: string;
  idade: number;
  telefones: { numero: string }[];
}

export interface UpdateContactCommand {
  id: string;
  nome: string;
  idade: number;
  telefones: { numero: string }[];
}

export interface Phone {
  idcontato: number;
  id: number;
  numero: string;
}
