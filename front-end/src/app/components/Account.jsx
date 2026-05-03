import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { User, Package, Calendar, PackagePlus, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function Account() {
  const { user, accessToken, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !accessToken) {
      navigate('/signin?redirect=/account');
      return;
    }

    fetchOrders();
  }, [user, accessToken, navigate]);

  const fetchOrders = async () => {
    if (!accessToken) return;

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/orders`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      } else {
        toast.error('Nepavyko užkrauti užsakymų');
      }
    } catch (error) {
      console.error('Fetch orders error:', error);
      toast.error('Įvyko klaida kraunant užsakymus');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
    toast.success('Sėkmingai atsijungėte');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'payment_failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'paid':
        return 'Apmokėtas';
      case 'pending':
        return 'Laukiama';
      case 'payment_failed':
        return 'Mokėjimas nepavyko';
      default:
        return status;
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Mano paskyra</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6 pb-6 border-b border-gray-200">
                <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {user.user_metadata?.name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">
                    {user.user_metadata?.name || 'Vartotojas'}
                  </h2>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-gray-600">
                  <Package className="w-5 h-5" />
                  <span>
                    Užsakymai: <span className="font-bold text-gray-900">{orders.length}</span>
                  </span>
                </div>
                <div className="flex items-center space-x-3 text-gray-600">
                  <Calendar className="w-5 h-5" />
                  <span>
                    Narys nuo:{' '}
                    {new Date(user.created_at || Date.now()).toLocaleDateString('lt-LT')}
                  </span>
                </div>
              </div>

              <button
                onClick={handleSignOut}
                className="w-full mt-6 bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition"
              >
                Atsijungti
              </button>

              {isAdmin && (
                <>
                  <Link
                    to="/admin/supply"
                    className="w-full mt-3 flex items-center justify-center space-x-2 bg-gray-100 text-gray-900 py-3 rounded-lg hover:bg-gray-200 transition font-medium"
                  >
                    <PackagePlus className="w-5 h-5" />
                    <span>Pridėti detalę</span>
                  </Link>
                  <Link
                    to="/admin/orders"
                    className="w-full mt-3 flex items-center justify-center space-x-2 bg-gray-100 text-gray-900 py-3 rounded-lg hover:bg-gray-200 transition font-medium"
                  >
                    <ClipboardList className="w-5 h-5" />
                    <span>Visi užsakymai</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Orders */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Užsakymų istorija</h2>

              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">Jūs dar neturite užsakymų</p>
                  <button
                    onClick={() => navigate('/products')}
                    className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
                  >
                    Pradėti apsipirkimą
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
                    >
                      {/* Order Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 pb-4 border-b border-gray-200">
                        <div>
                          <p className="text-sm text-gray-600">Užsakymo nr.</p>
                          <p className="font-mono text-sm font-medium text-gray-900">
                            {order.id}
                          </p>
                        </div>
                        <div className="flex items-center space-x-3 mt-3 sm:mt-0">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              order.status
                            )}`}
                          >
                            {getStatusText(order.status)}
                          </span>
                          <p className="text-sm text-gray-600">
                            {new Date(order.createdAt).toLocaleDateString('lt-LT')}
                          </p>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="space-y-3 mb-4">
                        {order.items.map((item, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <div>
                              <span className="font-medium text-gray-900">{item.name}</span>
                              <span className="text-gray-600"> x {item.quantity}</span>
                            </div>
                            <span className="font-medium text-gray-900">
                              €{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Shipping Info */}
                      <div className="bg-gray-50 rounded-lg p-4 mb-4 text-sm">
                        <p className="font-medium text-gray-900 mb-2">Pristatymo informacija</p>
                        <div className="text-gray-600 space-y-1">
                          <p>{order.shippingInfo.name}</p>
                          <p>{order.shippingInfo.address}</p>
                          <p>
                            {order.shippingInfo.city}, {order.shippingInfo.postalCode}
                          </p>
                          <p>{order.shippingInfo.phone}</p>
                          <p className="mt-2 text-xs text-gray-500">
                            {order.shippingInfo.deliveryMethod === 'omniva'
                              ? 'Omniva paštomatas'
                              : 'DPD kurjeris'}
                          </p>
                        </div>
                      </div>

                      {/* Total */}
                      <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                        <span className="text-gray-600">Iš viso:</span>
                        <span className="text-2xl font-bold text-gray-900">
                          €{order.totalAmount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
