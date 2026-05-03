import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '../../../data/store.json');

// Load store from disk on startup
let store = {};
try {
  store = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
} catch {
  store = {};
}

const persist = () => {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
};

export const set = (key, value) => {
  store[key] = value;
  persist();
};

export const get = (key) => store[key] ?? null;

export const mget = (keys) => keys.map(k => store[k]).filter(v => v != null);
