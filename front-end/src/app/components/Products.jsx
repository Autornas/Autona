import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Search, SlidersHorizontal, X } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
import { useCart } from '../contexts/CartContext';
import { toast } from 'sonner';

const manufacturers = ['Audi', 'Mercedes-Benz', 'BMW', 'Volkswagen', 'Opel', 'Toyota', 'Ford', 'Renault', 'Peugeot', 'Kita'];
const categories = [
  'Stabdžiai',
  'Važiuoklė',
  'Variklis',
  'Sankaba',
  'Filtrai',
  'Tepalai',
  'Elektros sistema',
  'Aušinimo sistema',
  'Kėbulas',
  'Priedai',
  'Kita',
];

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem } = useCart();

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedManufacturer, setSelectedManufacturer] = useState(
    searchParams.get('manufacturer') || ''
  );
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || ''
  );
  const [selectedModel, setSelectedModel] = useState(
    searchParams.get('model') || ''
  );
  const [showOnlySale, setShowOnlySale] = useState(
    searchParams.get('sale') === 'true'
  );
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '');
    setSelectedManufacturer(searchParams.get('manufacturer') || '');
    setSelectedModel(searchParams.get('model') || '');
  }, [searchParams]);

  useEffect(() => {
    applyFilters();
  }, [
    products,
    searchQuery,
    selectedManufacturer,
    selectedCategory,
    selectedModel,
    showOnlySale,
    priceRange,
  ]);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/products`);

      const data = await response.json();

      if (response.ok) {
        setProducts(data.products || []);
      } else {
        toast.error('Nepavyko užkrauti produktų');
      }
    } catch (error) {
      console.error('Fetch products error:', error);
      toast.error('Įvyko klaida kraunant produktus');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.brand.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.sku.toLowerCase().includes(query)
      );
    }

    // Manufacturer
    if (selectedManufacturer) {
      filtered = filtered.filter((p) => p.manufacturer === selectedManufacturer);
    }

    // Category
    if (selectedCategory) {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    // Model
    if (selectedModel) {
      filtered = filtered.filter((p) => p.models.includes(selectedModel));
    }

    // Sale
    if (showOnlySale) {
      filtered = filtered.filter((p) => p.sale);
    }

    // Price range
    filtered = filtered.filter(
      (p) =>
        (p.salePrice || p.price) >= priceRange[0] &&
        (p.salePrice || p.price) <= priceRange[1]
    );

    setFilteredProducts(filtered);
  };

  const handleAddToCart = (product) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      salePrice: product.salePrice,
      image: product.image,
      brand: product.brand,
    });
    toast.success('Produktas pridėtas į krepšelį');
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedManufacturer('');
    setSelectedCategory('');
    setSelectedModel('');
    setShowOnlySale(false);
    setPriceRange([0, 500]);
    setSearchParams({});
  };

  const hasActiveFilters =
    searchQuery ||
    selectedManufacturer ||
    selectedCategory ||
    selectedModel ||
    showOnlySale ||
    priceRange[0] > 0 ||
    priceRange[1] < 500;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Produktai</h1>

          {/* Search Bar */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Ieškoti produktų..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden flex items-center justify-center space-x-2 px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition"
            >
              <SlidersHorizontal className="w-5 h-5" />
              <span>Filtrai</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <div
            className={`${
              showFilters ? 'block' : 'hidden'
            } md:block w-full md:w-64 flex-shrink-0`}
          >
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">Filtrai</h2>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-red-600 hover:text-red-700 flex items-center space-x-1"
                  >
                    <X className="w-4 h-4" />
                    <span>Išvalyti</span>
                  </button>
                )}
              </div>

              {/* Manufacturer Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gamintojas
                </label>
                <select
                  value={selectedManufacturer}
                  onChange={(e) => setSelectedManufacturer(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                >
                  <option value="">Visi</option>
                  {manufacturers.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kategorija
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                >
                  <option value="">Visos</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sale Filter */}
              <div className="mb-6">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOnlySale}
                    onChange={(e) => setShowOnlySale(e.target.checked)}
                    className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Tik akcijų prekės
                  </span>
                </label>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kaina: €{priceRange[0]} - €{priceRange[1]}
                </label>
                <div className="space-y-2">
                  <input
                    type="range"
                    min="0"
                    max="500"
                    value={priceRange[1]}
                    onChange={(e) =>
                      setPriceRange([priceRange[0], parseInt(e.target.value)])
                    }
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-gray-600">
                Rasta <span className="font-bold">{filteredProducts.length}</span>{' '}
                produktų
              </p>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <p className="text-gray-500 text-lg">Produktų nerasta</p>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="mt-4 text-black hover:underline"
                  >
                    Išvalyti filtrus
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition group"
                  >
                    <Link to={`/products/${product.id}`} className="block relative">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="w-full h-48 bg-gray-100 flex items-center justify-center group-hover:bg-gray-200 transition duration-300">
                          <span className="text-4xl text-gray-300">🔧</span>
                        </div>
                      )}
                    </Link>
                    <div className="p-4">
                      <p className="text-xs text-gray-500 mb-1">{product.brand}</p>
                      <Link to={`/products/${product.id}`}>
                        <h3 className="text-lg font-bold text-gray-900 mb-1 hover:text-gray-700 line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-gray-500 mb-2">{product.category}</p>
                      <p className="text-xs text-gray-600 mb-3">
                        {product.compatible[0]}
                      </p>
                      <div className="flex items-baseline space-x-2 mb-3">
                        {product.salePrice ? (
                          <>
                            <span className="text-2xl font-bold text-gray-900">
                              €{product.salePrice.toFixed(2)}
                            </span>
                            <span className="text-sm text-gray-400 line-through">
                              €{product.price.toFixed(2)}
                            </span>
                          </>
                        ) : (
                          <span className="text-2xl font-bold text-gray-900">
                            €{product.price.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock === 0}
                        className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        {product.stock === 0 ? 'Išparduota' : 'Į krepšelį'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
