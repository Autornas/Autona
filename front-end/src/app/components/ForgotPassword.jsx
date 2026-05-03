import { useState } from 'react';
import { Link } from 'react-router';
import { KeyRound } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Klaida');
      setSent(true);
    } catch (err) {
      toast.error(err.message || 'Nepavyko išsiųsti el. laiško');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-4">
              <KeyRound className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Pamiršote slaptažodį?</h2>
            <p className="text-gray-600 mt-2">
              Įveskite el. paštą ir išsiųsime nuorodą slaptažodžiui atkurti
            </p>
          </div>

          {sent ? (
            <div className="text-center space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium">El. laiškas išsiųstas!</p>
                <p className="text-green-700 text-sm mt-1">
                  Patikrinkite savo pašto dėžutę ir sekite nuorodą slaptažodžiui atkurti.
                </p>
              </div>
              <Link to="/signin" className="block text-black font-medium hover:underline">
                ← Grįžti į prisijungimą
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  El. paštas
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="jusu@pastas.lt"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition disabled:bg-gray-400 font-medium"
              >
                {loading ? 'Siunčiama...' : 'Siųsti atkūrimo nuorodą'}
              </button>

              <div className="text-center">
                <Link to="/signin" className="text-gray-600 hover:text-black text-sm">
                  ← Grįžti į prisijungimą
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
