import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';

export function SignUp() {
  const [searchParams] = useSearchParams();
  const { user, signUp } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const redirect = searchParams.get('redirect') || '/';

  useEffect(() => {
    if (user) {
      navigate(redirect);
    }
  }, [user, navigate, redirect]);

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
      await signUp(email, password, name);
      toast.success('Paskyra sukurta sėkmingai!');
      navigate(redirect);
    } catch (error) {
      toast.error(error.message || 'Registracija nepavyko');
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
              <UserPlus className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Registruotis</h2>
            <p className="text-gray-600 mt-2">
              Sukurkite naują paskyrą
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vardas, pavardė
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Jonas Jonaitis"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
              />
            </div>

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
                minLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Bent 6 simboliai
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pakartoti slaptažodį
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="••••••••"
                minLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition disabled:bg-gray-400 font-medium"
            >
              {loading ? 'Registruojamasi...' : 'Registruotis'}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Jau turite paskyrą?{' '}
              <Link
                to={`/signin${redirect !== '/' ? `?redirect=${redirect}` : ''}`}
                className="text-black font-medium hover:underline"
              >
                Prisijungti
              </Link>
            </p>
          </div>
        </div>

        {/* Info */}
        <div className="mt-6 bg-gray-100 rounded-lg p-4">
          <p className="text-sm text-gray-700">
            Užsiregistravę galėsite:
          </p>
          <ul className="mt-2 space-y-1 text-sm text-gray-600">
            <li>• Stebėti užsakymų istoriją</li>
            <li>• Greitai užbaigti pirkimą</li>
            <li>• Gauti išskirtinius pasiūlymus</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
