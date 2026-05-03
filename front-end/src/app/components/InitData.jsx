import { useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function InitData() {
  useEffect(() => {
    fetch(`${API_URL}/api/products/init`, { method: 'POST' })
      .catch(console.error);
  }, []);
  return null;
}
