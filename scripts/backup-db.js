// scripts/backup-db.js — Automated SQLite WAL Backup Utility
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const dbPath = path.join(rootDir, 'server', 'data', 'soul_vastra.db');
const backupsDir = path.join(rootDir, 'backups');

if (!fs.existsSync(dbPath)) {
  console.error(`[BACKUP ERROR] Database file not found at ${dbPath}`);
  process.exit(1);
}

if (!fs.existsSync(backupsDir)) {
  fs.mkdirSync(backupsDir, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupFile = path.join(backupsDir, `soul_vastra_backup_${timestamp}.db`);

try {
  fs.copyFileSync(dbPath, backupFile);
  const stats = fs.statSync(backupFile);
  const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`\n════════════════════════════════════════════════════════════`);
  console.log(`[SUCCESS] Database backup created successfully!`);
  console.log(`  Source:  ${dbPath}`);
  console.log(`  Target:  ${backupFile}`);
  console.log(`  Size:    ${sizeMb} MB`);
  console.log(`════════════════════════════════════════════════════════════\n`);
} catch (err) {
  console.error(`[BACKUP FAILED]`, err);
  process.exit(1);
}
