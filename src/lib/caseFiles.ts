import JSZip from 'jszip';
import type { CaseBundle, CaseFile, CaseSource } from '../types';

const IGNORED_SEGMENTS = ['__MACOSX', '.git', 'node_modules'];
const IGNORED_NAMES = ['.DS_Store', 'Thumbs.db', 'desktop.ini'];

let counter = 0;
const nextId = () => `file-${++counter}`;

function isIgnored(path: string): boolean {
  const segments = path.split('/');
  const name = segments[segments.length - 1];
  if (!name || name.startsWith('._')) return true;
  if (IGNORED_NAMES.includes(name)) return true;
  return segments.some((segment) => IGNORED_SEGMENTS.includes(segment));
}

function toCaseFile(path: string, size: number): CaseFile {
  const name = path.split('/').pop() ?? path;
  const dot = name.lastIndexOf('.');
  return {
    id: nextId(),
    path,
    name,
    ext: dot > 0 ? name.slice(dot + 1).toLowerCase() : '',
    size,
  };
}

export const isZip = (file: File) =>
  file.type === 'application/zip' || /\.zip$/i.test(file.name);

/** Reads a picked folder (`webkitdirectory`) or a set of loose files. */
export async function readPickedFiles(fileList: FileList): Promise<CaseFile[]> {
  const picked = Array.from(fileList);
  const collected: CaseFile[] = [];

  for (const file of picked) {
    if (isZip(file)) {
      collected.push(...(await readZip(file)));
      continue;
    }
    const relative = (file as File & { webkitRelativePath?: string }).webkitRelativePath;
    const path = relative && relative.length > 0 ? relative : file.name;
    if (!isIgnored(path)) collected.push(toCaseFile(path, file.size));
  }

  return dedupe(collected);
}

/** Expands a ZIP archive in the browser so the file tree is real, not guessed. */
export async function readZip(file: File): Promise<CaseFile[]> {
  const archive = await JSZip.loadAsync(file);
  const root = file.name.replace(/\.zip$/i, '');
  const collected: CaseFile[] = [];

  archive.forEach((path, entry) => {
    if (entry.dir || isIgnored(path)) return;
    const size = (entry as unknown as { _data?: { uncompressedSize?: number } })._data
      ?.uncompressedSize;
    collected.push(toCaseFile(`${root}/${path}`, size ?? 0));
  });

  return dedupe(collected);
}

/** Walks a dropped directory tree via the entries API. */
export async function readDroppedItems(items: DataTransferItemList): Promise<CaseFile[]> {
  const entries: FileSystemEntry[] = [];
  for (const item of Array.from(items)) {
    const entry = item.webkitGetAsEntry?.();
    if (entry) entries.push(entry);
  }

  if (entries.length === 0) return [];

  const collected: CaseFile[] = [];
  await Promise.all(entries.map((entry) => walkEntry(entry, '', collected)));
  return dedupe(collected);
}

async function walkEntry(entry: FileSystemEntry, prefix: string, out: CaseFile[]): Promise<void> {
  const path = prefix ? `${prefix}/${entry.name}` : entry.name;

  if (entry.isFile) {
    const file = await new Promise<File>((resolve, reject) =>
      (entry as FileSystemFileEntry).file(resolve, reject),
    );
    if (isZip(file)) {
      out.push(...(await readZip(file)));
      return;
    }
    if (!isIgnored(path)) out.push(toCaseFile(path, file.size));
    return;
  }

  const reader = (entry as FileSystemDirectoryEntry).createReader();
  const children = await readAllEntries(reader);
  await Promise.all(children.map((child) => walkEntry(child, path, out)));
}

/** `readEntries` returns at most 100 entries per call, so it has to be drained. */
function readAllEntries(reader: FileSystemDirectoryReader): Promise<FileSystemEntry[]> {
  return new Promise((resolve, reject) => {
    const all: FileSystemEntry[] = [];
    const read = () =>
      reader.readEntries((batch) => {
        if (batch.length === 0) {
          resolve(all);
          return;
        }
        all.push(...batch);
        read();
      }, reject);
    read();
  });
}

function dedupe(files: CaseFile[]): CaseFile[] {
  const seen = new Set<string>();
  return files.filter((file) => {
    if (seen.has(file.path)) return false;
    seen.add(file.path);
    return true;
  });
}

function deriveReference(name: string): string {
  const match = name.match(/(\d{2,4})[-_/](\d{2,4})/);
  if (match) return `DON/${new Date().getFullYear()}/${match[2].padStart(4, '0')}`;
  const digits = name.match(/\d+/)?.[0];
  if (digits) return `DON/${new Date().getFullYear()}/${digits.padStart(4, '0')}`;
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 9999;
  return `DON/${new Date().getFullYear()}/${String(hash).padStart(4, '0')}`;
}

function deriveName(files: CaseFile[], fallback: string): string {
  const roots = new Set(files.map((file) => file.path.split('/')[0]));
  if (roots.size === 1) {
    const [root] = Array.from(roots);
    if (root && root.includes('.') === false) return root;
  }
  return fallback;
}

export function buildBundle(
  files: CaseFile[],
  source: CaseSource,
  options: { name?: string; reference?: string; landedFrom?: string } = {},
): CaseBundle {
  const name = options.name ?? deriveName(files, 'Uploaded case');
  return {
    id: `bundle-${Date.now()}`,
    name,
    reference: options.reference ?? deriveReference(name),
    source,
    files,
    totalSize: files.reduce((total, file) => total + file.size, 0),
    receivedAt: Date.now(),
    landedFrom: options.landedFrom,
  };
}

export function groupByFolder(files: CaseFile[]): Array<{ folder: string; files: CaseFile[] }> {
  const groups = new Map<string, CaseFile[]>();
  for (const file of files) {
    const segments = file.path.split('/');
    const folder = segments.length > 1 ? segments.slice(0, -1).join('/') : 'root';
    const existing = groups.get(folder);
    if (existing) existing.push(file);
    else groups.set(folder, [file]);
  }
  return Array.from(groups, ([folder, grouped]) => ({ folder, files: grouped })).sort((a, b) =>
    a.folder.localeCompare(b.folder),
  );
}
