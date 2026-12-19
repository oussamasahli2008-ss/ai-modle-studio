import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { DesignDocument } from '../src/lib/design';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: number;
  updatedAt: number;
}

export interface StoredSession {
  id: string;
  userId: string;
  tokenHash: string;
  csrfHash: string;
  createdAt: number;
  expiresAt: number;
}

export interface StoredProject {
  id: string;
  userId: string;
  name: string;
  document: DesignDocument;
  createdAt: number;
  updatedAt: number;
}

export interface StoreData {
  users: StoredUser[];
  sessions: StoredSession[];
  projects: StoredProject[];
}

function emptyData(): StoreData {
  return { users: [], sessions: [], projects: [] };
}

function isStoreData(value: unknown): value is StoreData {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<StoreData>;
  return Array.isArray(data.users) && Array.isArray(data.sessions) && Array.isArray(data.projects);
}

export class JsonStore {
  private readonly filePath: string;
  private queue: Promise<void> = Promise.resolve();

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  private async read(): Promise<StoreData> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      const parsed: unknown = JSON.parse(raw);
      if (!isStoreData(parsed)) throw new Error('Account data file is corrupt.');
      return parsed;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return emptyData();
      throw error;
    }
  }

  private async write(data: StoreData): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true, mode: 0o700 });
    const temporary = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(temporary, JSON.stringify(data, null, 2), { mode: 0o600 });
    await fs.rename(temporary, this.filePath);
  }

  async readData(): Promise<StoreData> {
    await this.queue;
    return this.read();
  }

  async update<T>(mutator: (data: StoreData) => Promise<T> | T): Promise<T> {
    const run = this.queue.then(async () => {
      const data = await this.read();
      const result = await mutator(data);
      await this.write(data);
      return result;
    });
    this.queue = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }
}
