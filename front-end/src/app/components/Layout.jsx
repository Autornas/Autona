import { Outlet, Link, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { ShoppingCart, User, LogOut, Menu, X, PackagePlus } from 'lucide-react';
import { useState } from 'react';
export function Layout() {
  const { user, isAdmin, signOut } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="sticky top-0 z-50 bg-black text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2" onClick={() => setMobileMenuOpen(false)}>
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-black font-bold text-xl">AU</span>
              </div>
              <span className="font-bold text-xl hidden sm:block">AUTONA</span>
            </Link>

            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="hover:text-gray-300 transition">
                Pradžia
              </Link>
              <Link to="/products" className="hover:text-gray-300 transition">
                Produktai
              </Link>
            </nav>

            {/* Right Menu */}
            <div className="flex items-center space-x-4">
              {/* Admin add parts icon */}
              {isAdmin && (
                <Link
                  to="/admin/supply"
                  className="relative hover:text-gray-300 transition"
                  title="Pridėti detalę"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <PackagePlus className="w-6 h-6" />
                </Link>
              )}

              {/* Cart */}
              <Link
                to="/cart"
                className="relative hover:text-gray-300 transition"
                onClick={() => setMobileMenuOpen(false)}
              >
                <ShoppingCart className="w-6 h-6" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>

              {/* User Menu */}
              {user ? (
                <div className="hidden md:flex items-center space-x-4">
                  <Link
                    to="/account"
                    className="flex items-center space-x-2 hover:text-gray-300 transition"
                  >
                    <User className="w-5 h-5" />
                    <span>{user.user_metadata?.name || user.email}</span>
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center space-x-2 hover:text-gray-300 transition"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="hidden md:flex items-center space-x-4">
                  <Link to="/signin" className="hover:text-gray-300 transition">
                    Prisijungti
                  </Link>
                  <Link
                    to="/signup"
                    className="bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-200 transition"
                  >
                    Registruotis
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-700">
              <nav className="flex flex-col space-y-4">
                <Link
                  to="/"
                  className="hover:text-gray-300 transition"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Pradžia
                </Link>
                <Link
                  to="/products"
                  className="hover:text-gray-300 transition"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Produktai
                </Link>

                {user ? (
                  <>
                    <Link
                      to="/account"
                      className="hover:text-gray-300 transition"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Mano paskyra
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="text-left hover:text-gray-300 transition"
                    >
                      Atsijungti
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/signin"
                      className="hover:text-gray-300 transition"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Prisijungti
                    </Link>
                    <Link
                      to="/signup"
                      className="hover:text-gray-300 transition"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Registruotis
                    </Link>
                  </>
                )}
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-lg mb-4">AUTONA</h3>
              <p className="text-gray-400 text-sm">
                Kokybiškos automobilių detalės iš patikimo tiekėjo
              </p>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4">Kategorijos</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/products?category=Stabdžiai" className="hover:text-white">Stabdžiai</Link></li>
                <li><Link to="/products?category=Tepalai" className="hover:text-white">Tepalai</Link></li>
                <li><Link to="/products?category=Filtrai" className="hover:text-white">Filtrai</Link></li>
                <li><Link to="/products?category=Važiuoklė" className="hover:text-white">Važiuoklė</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4">Pristatymas</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Omniva paštomatai</li>
                <li>DPD kurjeriai</li>
                <li>Greitas pristatymas 1-3 d.d.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4">Kontaktai</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>El. paštas: info@autona.lt</li>
                <li>Tel: +37064027155</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-sm text-gray-400">
            © 2026 AUTONA. Visos teisės saugomos.
          </div>
        </div>
      </footer>
    </div>
  );
}
