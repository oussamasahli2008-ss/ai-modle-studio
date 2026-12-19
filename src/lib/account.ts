import type { DesignDocument } from './design';

export interface AccountUser {
  id: string;
  name: string;
  email: string;
  createdAt: number;
}

export interface AccountProjectSummary {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

export interface AccountProject extends AccountProjectSummary {
  document: DesignDocument;
}
