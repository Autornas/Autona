import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import { KeyRound } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function ResetPassword() {
  const navigate = useNavigate();
  const [accessToken, setAccessToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [invalidLink, setInvalidLink] = useState(false);

  useEffect(() => {
    // Supabase puts the token in the URL hash: #access_token=...&type=recovery
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.replace('#', ''));
    const token = params.get('access_token');
    const type = params.get('type');

    if (!token || type !== 'recovery') {
      setInvalidLink(true);
      return;
    }
    setAccessToken(token);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Slaptažodžiai nesutampa');
      return;
    }
    if (password.length < 6) {
      toast.error('Slaptažodis turi būti bent 6 simbolių');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_token: accessToken, new_password: password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Klaida');
      toast.success('Slaptažodis sėkmingai pakeistas!');
      navigate('/signin');
    } catch (err) {
      toast.error(err.message || 'Nepavyko pakeisti slaptažodžio');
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
            <h2 className="text-3xl font-bold text-gray-900">Naujas slaptažodis</h2>
            <p className="text-gray-600 mt-2">Įveskite naują slaptažodį</p>
          </div>

          {invalidLink ? (
            <div className="text-center space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 font-medium">Netinkama arba pasibaigusi nuoroda</p>
                <p className="text-red-700 text-sm mt-1">
                  Pabandykite dar kartą paprašyti slaptažodžio atkūrimo.
                </p>
              </div>
              <Link to="/forgot-password" className="block text-black font-medium hover:underline">
                Atkurti slaptažodį
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Naujas slaptažodis
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pakartokite slaptažodį
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition disabled:bg-gray-400 font-medium"
              >
                {loading ? 'Keičiama...' : 'Pakeisti slaptažodį'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
