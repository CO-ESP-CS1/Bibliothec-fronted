import type { BibliothequeItem } from "./types";

const DB_NAME = "bibliothec-offline";
const DB_VERSION = 2;
const STORE = "livres";
const BIBLIOTHEQUE_STORE = "bibliotheque";

export interface OfflineBookRecord {
  key: string;
  userId: string;
  livreId: string;
  achatId: string;
  titre: string;
  format: string;
  pdfData: ArrayBuffer;
  cachedAt: number;
}

function storeKey(userId: string, livreId: string) {
  return `${userId}:${livreId}`;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = (event) => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const os = db.createObjectStore(STORE, { keyPath: "key" });
        os.createIndex("userId", "userId", { unique: false });
        os.createIndex("livreId", "livreId", { unique: false });
      }
      if (
        event.oldVersion < 2 &&
        !db.objectStoreNames.contains(BIBLIOTHEQUE_STORE)
      ) {
        db.createObjectStore(BIBLIOTHEQUE_STORE, { keyPath: "userId" });
      }
    };
  });
}

export async function saveOfflineBook(
  record: Omit<OfflineBookRecord, "key" | "cachedAt"> & { cachedAt?: number },
): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({
      ...record,
      key: storeKey(record.userId, record.livreId),
      cachedAt: record.cachedAt ?? Date.now(),
    } satisfies OfflineBookRecord);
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

export async function getOfflineBook(
  userId: string,
  livreId: string,
): Promise<OfflineBookRecord | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(storeKey(userId, livreId));
    req.onsuccess = () => {
      db.close();
      resolve((req.result as OfflineBookRecord) ?? null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function hasOfflineBook(
  userId: string,
  livreId: string,
): Promise<boolean> {
  const book = await getOfflineBook(userId, livreId);
  return book !== null;
}

export async function listOfflineBooks(userId: string): Promise<OfflineBookRecord[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const index = tx.objectStore(STORE).index("userId");
    const req = index.getAll(userId);
    req.onsuccess = () => {
      db.close();
      resolve((req.result as OfflineBookRecord[]) ?? []);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function removeOfflineBook(
  userId: string,
  livreId: string,
): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(storeKey(userId, livreId));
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

interface BibliothequeCacheRecord {
  userId: string;
  items: BibliothequeItem[];
  cachedAt: number;
}

export async function saveBibliothequeCache(
  userId: string,
  items: BibliothequeItem[],
): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BIBLIOTHEQUE_STORE, "readwrite");
    tx.objectStore(BIBLIOTHEQUE_STORE).put({
      userId,
      items,
      cachedAt: Date.now(),
    } satisfies BibliothequeCacheRecord);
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

export async function getBibliothequeCache(
  userId: string,
): Promise<BibliothequeItem[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BIBLIOTHEQUE_STORE, "readonly");
    const req = tx.objectStore(BIBLIOTHEQUE_STORE).get(userId);
    req.onsuccess = () => {
      db.close();
      const record = req.result as BibliothequeCacheRecord | undefined;
      resolve(record?.items ?? []);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}
