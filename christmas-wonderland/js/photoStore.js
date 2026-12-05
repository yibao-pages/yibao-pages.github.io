// IndexedDB-backed photo store so user-chosen local images persist across reloads
// without hitting localStorage's 5MB limit.

import { generateDefaultPhotos } from './defaultPhotos.js';

const DB_NAME = 'ChristmasWonderlandPhotosDB';
const STORE_NAME = 'photos';
const DB_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function resizeImageFile(file, maxDim = 1024) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export class PhotoStore {
  constructor() {
    this.photos = [];
    this.db = null;
  }

  async init() {
    try {
      this.db = await openDB();
      const saved = await this._getAllFromDB();
      if (saved && saved.length > 0) {
        this.photos = saved.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      } else {
        this.photos = generateDefaultPhotos();
      }
    } catch (err) {
      console.warn('IndexedDB unavailable, using in-memory photos:', err);
      this.photos = generateDefaultPhotos();
    }
    return this.photos;
  }

  _getAllFromDB() {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async _saveAllToDB() {
    if (!this.db) return;
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      this.photos.forEach((p, idx) => {
        store.put({ ...p, order: idx });
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async addFiles(fileList, replaceAll = false) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return [];

    const added = [];
    for (const file of files) {
      try {
        const dataUrl = await resizeImageFile(file);
        const cleanTitle = file.name.replace(/\.[^.]+$/, '').slice(0, 28) || '我的冬日回忆';
        added.push({
          id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          title: cleanTitle,
          dataUrl,
          isDefault: false,
        });
      } catch (e) {
        console.warn('Failed to load image:', file.name, e);
      }
    }

    if (added.length === 0) return [];

    if (replaceAll) {
      this.photos = added;
    } else {
      // If currently only showing default photos and user adds photos, keep or append
      this.photos = [...this.photos, ...added];
    }

    await this._saveAllToDB();
    return added;
  }

  async removePhoto(id) {
    this.photos = this.photos.filter((p) => p.id !== id);
    if (this.photos.length === 0) {
      this.photos = generateDefaultPhotos();
    }
    await this._saveAllToDB();
    return this.photos;
  }

  async updateTitle(id, title) {
    const item = this.photos.find((p) => p.id === id);
    if (item) {
      item.title = title.trim() || '冬日回忆';
      await this._saveAllToDB();
    }
  }

  async resetToDefaults() {
    this.photos = generateDefaultPhotos();
    if (this.db) {
      const tx = this.db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
    }
    return this.photos;
  }
}
