import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft, ShoppingCart, Check, Package, Truck } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
import { useCart } from '../contexts/CartContext';
import { toast } from 'sonner';

export function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/products/${id}`);

      const data = await response.json();

      if (response.ok) {
        setProduct(data.product);
      } else {
        toast.error('Produktas nerastas');
      }
    } catch (error) {
      console.error('Fetch product error:', error);
      toast.error('Įvyko klaida kraunant produktą');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;

    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        salePrice: product.salePrice,
        image: product.image,
        brand: product.brand,
      });
    }

    toast.success(`${quantity} vnt. pridėta į krepšelį`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Produktas nerastas
          </h2>
          <Link to="/products" className="text-black hover:underline">
            Grįžti į produktus
          </Link>
        </div>
      </div>
    );
  }

  const finalPrice = product.salePrice || product.price;

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link
          to="/products"
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-black transition mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Grįžti į produktus</span>
        </Link>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 md:p-8">
            {/* Product Image */}
            <div className="relative">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover rounded-lg"
              />
              {product.sale && (
                <div className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-full font-bold">
                  AKCIJA
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-2">{product.brand}</p>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {product.name}
                </h1>
                <p className="text-gray-600">{product.category}</p>
              </div>

              {/* Price */}
              <div className="mb-6 pb-6 border-b border-gray-200">
                <div className="flex items-baseline space-x-3">
                  {product.salePrice ? (
                    <>
                      <span className="text-4xl font-bold text-gray-900">
                        €{product.salePrice.toFixed(2)}
                      </span>
                      <span className="text-2xl text-gray-400 line-through">
                        €{product.price.toFixed(2)}
                      </span>
                      <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                        -
                        {Math.round(
                          ((product.price - product.salePrice) / product.price) * 100
                        )}
                        %
                      </span>
                    </>
                  ) : (
                    <span className="text-4xl font-bold text-gray-900">
                      €{product.price.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>

              {/* Stock Status */}
              <div className="mb-6">
                {product.stock > 0 ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <Check className="w-5 h-5" />
                    <span className="font-medium">
                      Sandėlyje ({product.stock} vnt.)
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-red-600">
                    <span className="font-medium">Išparduota</span>
                  </div>
                )}
              </div>

              {/* Quantity Selector */}
              {product.stock > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kiekis
                  </label>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 bg-gray-200 rounded-lg hover:bg-gray-300 transition flex items-center justify-center font-bold"
                    >
                      -
                    </button>
                    <span className="text-xl font-bold w-12 text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() =>
                        setQuantity(Math.min(product.stock, quantity + 1))
                      }
                      className="w-10 h-10 bg-gray-200 rounded-lg hover:bg-gray-300 transition flex items-center justify-center font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="w-full bg-black text-white py-4 rounded-lg hover:bg-gray-800 transition disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-lg font-medium mb-6"
              >
                <ShoppingCart className="w-6 h-6" />
                <span>
                  {product.stock === 0
                    ? 'Išparduota'
                    : `Pridėti į krepšelį - €${(finalPrice * quantity).toFixed(2)}`}
                </span>
              </button>

              {/* Delivery Info */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex items-start space-x-3">
                  <Package className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Pristatymas</p>
                    <p className="text-sm text-gray-600">
                      Omniva paštomatai arba DPD kurjeriai
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Truck className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Pristatymo laikas</p>
                    <p className="text-sm text-gray-600">1-3 darbo dienos</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="border-t border-gray-200 p-6 md:p-8">
            <div className="space-y-6">
              {/* Description */}
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-3">
                  Aprašymas
                </h2>
                <p className="text-gray-600">{product.description}</p>
              </div>

              {/* Compatibility */}
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-3">
                  Suderinamumas
                </h2>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Gamintojas
                      </p>
                      <p className="text-gray-900">{product.manufacturer}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Modeliai
                      </p>
                      <p className="text-gray-900">{product.models.join(', ')}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Gamybos metai
                      </p>
                      <p className="text-gray-900">{product.years.join(', ')}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Prekės kodas
                      </p>
                      <p className="text-gray-900 font-mono">{product.sku}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compatible Vehicles */}
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-3">
                  Tinka šiems automobiliams
                </h2>
                <div className="flex flex-wrap gap-2">
                  {product.compatible.map((car, index) => (
                    <span
                      key={index}
                      className="bg-black text-white px-4 py-2 rounded-full text-sm"
                    >
                      {car}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
