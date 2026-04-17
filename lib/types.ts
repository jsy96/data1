export interface HSCode {
  id: number;
  serial_number: number;
  hs_code: string;
  english_name: string;
  chinese_notes: string;
  created_at: string;
  updated_at: string;
}

export interface HSCodeCreateInput {
  serial_number: number;
  hs_code: string;
  english_name: string;
  chinese_notes: string;
}

export interface HSCodeUpdateInput extends Partial<HSCodeCreateInput> {
  id: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}