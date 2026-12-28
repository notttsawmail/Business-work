import { copyFile, cp, mkdir } from 'node:fs/promises';
import path from 'node:path';

async function main() {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const root = path.resolve('data/backups', stamp);
  const uploadDir = path.resolve(process.env.UPLOAD_DIR || 'data/uploads');
  const dataFile = path.resolve(process.env.DATA_DIR || 'data', 'register.json');
  await mkdir(root, { recursive: true });
  await mkdir(uploadDir, { recursive: true });
  await copyFile(dataFile, path.join(root, 'register.json'));
  await cp(uploadDir, path.join(root, 'uploads'), { recursive: true, force: true });
  console.log(`Backup created in ${root}`);
}

main().catch((error) => { console.error(error); process.exit(1); });
