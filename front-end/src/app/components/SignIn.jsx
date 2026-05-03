import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { LogIn } from 'lucide-react';
import { toast } from 'sonner';

export function SignIn() {
  const [searchParams] = useSearchParams();
  const { user, signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const redirect = searchParams.get('redirect') || '/';

  useEffect(() => {
    if (user) {
      navigate(redirect);
    }
  }, [user, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signIn(email, password);
      toast.success('Sėkmingai prisijungėte!');
      navigate(redirect);
    } catch (error) {
      toast.error(error.message || 'Prisijungti nepavyko');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-4">
              <LogIn className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Prisijungti</h2>
            <p className="text-gray-600 mt-2">
              Prisijunkite prie savo paskyros
            </p>
          </div>

          {/* Form */}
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Slaptažodis
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
              {loading ? 'Jungiamasi...' : 'Prisijungti'}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center space-y-3">
            <div>
              <Link to="/forgot-password" className="text-sm text-gray-500 hover:text-black transition">
                Pamiršote slaptažodį?
              </Link>
            </div>
            <p className="text-gray-600">
              Neturite paskyros?{' '}
              <Link
                to={`/signup${redirect !== '/' ? `?redirect=${redirect}` : ''}`}
                className="text-black font-medium hover:underline"
              >
                Registruotis
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
