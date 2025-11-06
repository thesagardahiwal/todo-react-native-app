export interface Note {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  color: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteRequest {
  title: string;
  content: string;
  color?: string;
}

export interface UpdateNoteRequest {
  title: string;
  content: string;
  isPinned: boolean;
  color: string;
}

export interface User {
  id: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}