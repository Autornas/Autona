import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { CreditCard, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const deliveryMethods = [
  { id: 'omniva', name: 'Omniva paštomatas', price: 0, days: '2-3 darbo dienos' },
  { id: 'dpd', name: 'DPD kurjeris', price: 0, days: '1-2 darbo dienos' },
];

const CARD_ELEMENT_OPTIONS = {
  hidePostalCode: true,
  style: {
    base: {
      fontSize: '16px',
      color: '#1f2937',
      fontFamily: 'inherit',
      '::placeholder': { color: '#9ca3af' },
    },
    invalid: { color: '#ef4444' },
  },
};

function PaymentForm({ clientSecret, orderId, totalPrice, accessToken, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setPaying(true);

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: elements.getElement(CardElement) },
    });

    if (error) {
      toast.error(error.message);
      setPaying(false);
      return;
    }

    try {
      await fetch(`${API_URL}/api/orders/${orderId}/payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          paymentIntentId: paymentIntent.id,
          status: paymentIntent.status,
        }),
      });
    } catch (err) {
      console.error('Failed to update payment status:', err);
    }

    onSuccess();
  };

  return (
    <form onSubmit={handlePay}>
      <div className="border border-gray-300 rounded-lg p-4 mb-6 bg-white">
        <CardElement options={CARD_ELEMENT_OPTIONS} />
      </div>
      <p className="text-xs text-gray-500 mb-6 text-center">
        Jūsų mokėjimo duomenys saugomi Stripe. Mes jų nesaugome.
      </p>
      <button
        type="submit"
        disabled={!stripe || paying}
        className="w-full bg-black text-white py-4 rounded-lg hover:bg-gray-800 transition font-medium disabled:bg-gray-400"
      >
        {paying ? 'Apdorojama...' : `Mokėti €${totalPrice.toFixed(2)}`}
      </button>
    </form>
  );
}

export function Checkout() {
  const { user, accessToken } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [clientSecret, setClientSecret] = useState(null);
  const [orderId, setOrderId] = useState(null);

  const [name, setName] = useState(user?.user_metadata?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('omniva');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!user) {
      toast.error('Prašome prisijungti');
      navigate('/signin?redirect=/checkout');
      return;
    }
    if (items.length === 0) {
      navigate('/cart');
    }
  }, [user, items, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!accessToken) {
      toast.error('Prašome prisijungti');
      navigate('/signin?redirect=/checkout');
      return;
    }

    setLoading(true);

    try {
      const orderResponse = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.id,
            name: item.name,
            brand: item.brand,
            price: item.salePrice || item.price,
            quantity: item.quantity,
          })),
          totalAmount: totalPrice,
          shippingInfo: { name, email, phone, address, city, postalCode, deliveryMethod },
          notes,
        }),
      });

      if (!orderResponse.ok) {
        const err = await orderResponse.json();
        throw new Error(err.error || 'Failed to create order');
      }

      const { order } = await orderResponse.json();

      const paymentResponse = await fetch(`${API_URL}/api/payment/create-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ amount: totalPrice, orderId: order.id }),
      });

      if (!paymentResponse.ok) {
        const err = await paymentResponse.json();
        throw new Error(err.error || 'Failed to create payment intent');
      }

      const { clientSecret: secret } = await paymentResponse.json();

      setOrderId(order.id);
      setClientSecret(secret);
      setStep(2);
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Įvyko klaida');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    clearCart();
    toast.success('Užsakymas sėkmingai apmokėtas!');
    setStep(3);
    setTimeout(() => navigate('/account'), 3000);
  };

  if (!user || items.length === 0) return null;

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-black' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-black text-white' : 'bg-gray-300'}`}>
                1
              </div>
              <span className="font-medium hidden sm:inline">Pristatymas</span>
            </div>
            <div className="w-12 h-0.5 bg-gray-300" />
            <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-black' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-black text-white' : 'bg-gray-300'}`}>
                2
              </div>
              <span className="font-medium hidden sm:inline">Mokėjimas</span>
            </div>
            <div className="w-12 h-0.5 bg-gray-300" />
            <div className={`flex items-center space-x-2 ${step >= 3 ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-green-600 text-white' : 'bg-gray-300'}`}>
                3
              </div>
              <span className="font-medium hidden sm:inline">Patvirtinta</span>
            </div>
          </div>
        </div>

        {step === 1 && (
          <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Pristatymo informacija</h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Vardas, pavardė *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">El. paštas *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Telefono numeris *</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="+370 600 00000"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Adresas *</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  placeholder="Gatvė, namo nr., būto nr."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Miestas *</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pašto kodas *</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Pristatymo būdas</label>
                <div className="space-y-3">
                  {deliveryMethods.map((method) => (
                    <label
                      key={method.id}
                      className="flex items-center justify-between p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-black transition"
                    >
                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          name="delivery"
                          value={method.id}
                          checked={deliveryMethod === method.id}
                          onChange={(e) => setDeliveryMethod(e.target.value)}
                          className="w-4 h-4 text-black border-gray-300 focus:ring-black"
                        />
                        <div>
                          <p className="font-medium text-gray-900">{method.name}</p>
                          <p className="text-sm text-gray-600">{method.days}</p>
                        </div>
                      </div>
                      <span className="font-bold text-gray-900">
                        {method.price === 0 ? 'Nemokamas' : `€${method.price.toFixed(2)}`}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pastabos (neprivaloma)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Papildoma informacija apie užsakymą..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                />
              </div>

              {/* Order Summary */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-bold text-gray-900 mb-4">Užsakymo suvestinė</h3>
                <div className="space-y-2 mb-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{item.name} x {item.quantity}</span>
                      <span className="font-medium text-gray-900">
                        €{((item.salePrice || item.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-xl font-bold">
                    <span>Iš viso</span>
                    <span>€{totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white py-4 rounded-lg hover:bg-gray-800 transition font-medium disabled:bg-gray-400"
              >
                {loading ? 'Apdorojama...' : 'Pereiti prie mokėjimo'}
              </button>
            </form>
          </div>
        )}

        {step === 2 && clientSecret && (
          <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
            <div className="flex items-center space-x-3 mb-6">
              <CreditCard className="w-6 h-6 text-black" />
              <h2 className="text-2xl font-bold text-gray-900">Mokėjimas</h2>
            </div>

            {/* Order summary mini */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6 text-sm">
              <div className="flex justify-between font-bold text-gray-900">
                <span>Mokėtina suma</span>
                <span>€{totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <PaymentForm
                clientSecret={clientSecret}
                orderId={orderId}
                totalPrice={totalPrice}
                accessToken={accessToken}
                onSuccess={handlePaymentSuccess}
              />
            </Elements>
          </div>
        )}

        {step === 3 && (
          <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Užsakymas patvirtintas!</h2>
            <p className="text-gray-600 mb-6">Užsakymo patvirtinimas išsiųstas į {email}</p>
            <div className="bg-green-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-green-800">Jūsų užsakymas bus pristatytas per 1-3 darbo dienas</p>
            </div>
            <button
              onClick={() => navigate('/account')}
              className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition"
            >
              Peržiūrėti užsakymus
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
