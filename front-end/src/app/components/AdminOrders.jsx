import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { Package } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function AdminOrders() {
  const { user, accessToken, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !accessToken) {
      navigate('/signin');
      return;
    }
    if (!isAdmin) {
      navigate('/account');
      return;
    }
    fetchAllOrders();
  }, [user, accessToken, isAdmin, navigate]);

  const fetchAllOrders = async () => {
    try {
      const response = await fetch(`${API_URL}/api/orders/admin/all`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setOrders(data.orders || []);
    } catch {
      toast.error('Nepavyko užkrauti užsakymų');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'payment_failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'paid': return 'Apmokėtas';
      case 'pending': return 'Laukiama';
      case 'payment_failed': return 'Mokėjimas nepavyko';
      default: return status;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Visi užsakymai</h1>
          <button
            onClick={() => navigate('/account')}
            className="text-sm text-gray-600 hover:text-gray-900 underline"
          >
            Atgal į paskyrą
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Nėra užsakymų</p>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <div key={order.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 pb-4 border-b border-gray-200">
                    <div>
                      <p className="text-sm text-gray-600">Užsakymo nr.</p>
                      <p className="font-mono text-sm font-medium text-gray-900">{order.id}</p>
                      <p className="text-sm text-gray-500 mt-1">{order.userEmail}</p>
                    </div>
                    <div className="flex items-center space-x-3 mt-3 sm:mt-0">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                      <p className="text-sm text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString('lt-LT')}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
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

                  <div className="bg-gray-50 rounded-lg p-4 mb-4 text-sm">
                    <p className="font-medium text-gray-900 mb-2">Pristatymo informacija</p>
                    <div className="text-gray-600 space-y-1">
                      <p>{order.shippingInfo.name}</p>
                      <p>{order.shippingInfo.address}</p>
                      <p>{order.shippingInfo.city}, {order.shippingInfo.postalCode}</p>
                      <p>{order.shippingInfo.phone}</p>
                      <p className="mt-2 text-xs text-gray-500">
                        {order.shippingInfo.deliveryMethod === 'omniva' ? 'Omniva paštomatas' : 'DPD kurjeris'}
                      </p>
                    </div>
                  </div>

                  {order.notes && (
                    <div className="text-sm text-gray-600 mb-4">
                      <span className="font-medium text-gray-900">Pastabos: </span>{order.notes}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                    <span className="text-gray-600">Iš viso:</span>
                    <span className="text-2xl font-bold text-gray-900">€{order.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
