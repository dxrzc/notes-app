export interface User {
  id: string;
  username: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  isArchived: boolean;
  createdAt: string;
  categories: Category[];
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CreateNotePayload {
  title: string;
  content: string;
  categoryIds?: string[];
}

export interface UpdateNotePayload {
  title?: string;
  content?: string;
  isArchived?: boolean;
  categoryIds?: string[];
}

export interface NotesFilter {
  isArchived?: boolean;
  categoryId?: string;
}
