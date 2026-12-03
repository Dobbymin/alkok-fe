import { readFile } from 'node:fs/promises';
import path from 'node:path';

let cachedLogoDataUri: string | null | undefined;

export async function loadAlkokLogoDataUri(): Promise<string | null> {
  if (cachedLogoDataUri !== undefined) {
    return cachedLogoDataUri;
  }

  const candidates = [
    path.join(process.cwd(), 'public/icons/icon-192.png'),
    path.join(process.cwd(), 'apps/web/public/icons/icon-192.png'),
  ];

  for (const filePath of candidates) {
    try {
      const buffer = await readFile(filePath);
      cachedLogoDataUri = `data:image/png;base64,${buffer.toString('base64')}`;
      return cachedLogoDataUri;
    } catch {
      // Try next candidate path
    }
  }

  cachedLogoDataUri = null;
  return null;
}
