const DB_NAME = 'Calendar2027MediaDB';
const DB_VERSION = 1;
const STORE_NAME = 'media';

export interface MediaRecord {
  key: string;
  buffer: ArrayBuffer;
  mimeType: string;
  name: string;
  updatedAt: number;
}

export interface SerializedMediaRecord {
  key: string;
  base64: string;
  mimeType: string;
  name: string;
  updatedAt: number;
}

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveBinaryMedia(key: string, file: File): Promise<MediaRecord> {
  const buffer = await file.arrayBuffer();
  const record: MediaRecord = {
    key,
    buffer,
    mimeType: file.type || 'application/octet-stream',
    name: file.name || key,
    updatedAt: Date.now(),
  };
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => {
      db.close();
      resolve(record);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function putRawMediaRecord(record: MediaRecord): Promise<void> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function getBinaryMedia(key: string): Promise<MediaRecord | null> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => {
      db.close();
      resolve((req.result as MediaRecord | undefined) || null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function deleteBinaryMedia(key: string): Promise<void> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function getAllMediaRecords(): Promise<MediaRecord[]> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      db.close();
      resolve((req.result as MediaRecord[]) || []);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function getMediaInventory(): Promise<{
  photoMonths: number[];
  songMonths: number[];
  hasCustomEmblem: boolean;
}> {
  const records = await getAllMediaRecords();
  const photoMonths: number[] = [];
  const songMonths: number[] = [];
  let hasCustomEmblem = false;

  for (const r of records) {
    if (r.key.startsWith('photo_2027_')) {
      const m = Number(r.key.replace('photo_2027_', ''));
      if (!Number.isNaN(m)) photoMonths.push(m);
    } else if (r.key.startsWith('song_2027_')) {
      const m = Number(r.key.replace('song_2027_', ''));
      if (!Number.isNaN(m)) songMonths.push(m);
    } else if (r.key === 'app_icon_2027') {
      hasCustomEmblem = true;
    }
  }

  return { photoMonths, songMonths, hasCustomEmblem };
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}
