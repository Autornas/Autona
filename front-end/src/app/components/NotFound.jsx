import { Link } from 'react-router';
import { AlertCircle } from 'lucide-react';

export function NotFound() {
  return (
    <div className="bg-gray-50 min-h-screen flex items-center justify-center py-12 px-4">
      <div className="text-center">
        <AlertCircle className="w-24 h-24 text-gray-400 mx-auto mb-6" />
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-gray-700 mb-4">
          Puslapis nerastas
        </h2>
        <p className="text-gray-600 mb-8">
          Atsiprašome, bet puslapis, kurio ieškote, neegzistuoja.
        </p>
        <Link
          to="/"
          className="inline-block bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition"
        >
          Grįžti į pradžią
        </Link>
      </div>
    </div>
  );
}
