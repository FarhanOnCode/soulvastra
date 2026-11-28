import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('../', import.meta.url));
export const seedDir = path.join(rootDir, 'server', 'data');
export const storageDir = process.env.STORAGE_DIR;

export const databasePath = path.join(storageDir || seedDir, 'soul_vastra.db');
export const legacyAdminPath = path.join(storageDir || seedDir, 'admin.json');
export const uploadsDir = path.join(storageDir || rootDir, 'uploads');
export const backupsDir = path.join(storageDir || rootDir, 'backups');
