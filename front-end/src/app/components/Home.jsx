import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search, ChevronRight, Wrench, Droplet, Filter, Settings, Tag } from 'lucide-react';

const manufacturers = ['Audi', 'Mercedes-Benz', 'BMW', 'Volkswagen', 'Opel', 'Toyota'];

const popularModels = {
  'Audi': ['A3', 'A4', 'A5', 'A6', 'Q5'],
  'Mercedes-Benz': ['C-Class', 'E-Class', 'GLC', 'A-Class'],
  'BMW': ['3 Series', '5 Series', 'X3', 'X5'],
  'Volkswagen': ['Golf 6', 'Golf 7', 'Passat', 'Tiguan'],
  'Opel': ['Astra', 'Insignia', 'Corsa'],
  'Toyota': ['Corolla', 'Avensis', 'RAV4', 'Yaris'],
};

const categories = [
  {
    name: 'Stabdžiai',
    icon: Wrench,
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXAoAV3hB1HcR3Tc5ONzz055NX-bAW8AZ3fQ&s',
    description: 'Trinkelės, diskai, skystis',
  },
  {
    name: 'Tepalai',
    icon: Droplet,
    image: 'https://skelbiu-img.dgn.lt/1_5_4246447153/fuchs-made-in-germany-tepalai-alyva.jpg',
    description: 'Variklio, transmisijos',
  },
  {
    name: 'Filtrai',
    icon: Filter,
    image: 'https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=800',
    description: 'Oro, alyvos, kuro',
  },
  {
    name: 'Važiuoklė',
    icon: Settings,
    image: 'https://www.remontocentras.lt/wp-content/uploads/2019/05/audi-car-suspension-front-500x500.jpg',
    description: 'Amortizatoriai, spyruoklės',
  },
];

export function Home() {
  const navigate = useNavigate();
  const [searchManufacturer, setSearchManufacturer] = useState('');
  const [searchModel, setSearchModel] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();

    if (searchManufacturer && searchModel) {
      navigate(`/products?manufacturer=${searchManufacturer}&model=${searchModel}`);
    } else if (searchManufacturer) {
      navigate(`/products?manufacturer=${searchManufacturer}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
        <div className="absolute inset-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1752959818576-b0991721789d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBwYXJ0cyUyMG1vZGVybnxlbnwxfHx8fDE3NzQzNDkzMTJ8MA&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Hero"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Rask tinkamas detales greitai ir paprastai
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8">
              Kokybiškos automobilių detalės iš AD Baltic tiekėjo
            </p>

            {/* Quick Search Form */}
            <form onSubmit={handleSearch} className="bg-white rounded-lg p-4 md:p-6 shadow-2xl">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gamintojas
                  </label>
                  <select
                    value={searchManufacturer}
                    onChange={(e) => {
                      setSearchManufacturer(e.target.value);
                      setSearchModel('');
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-black focus:border-transparent"
                  >
                    <option value="">Pasirinkite</option>
                    {manufacturers.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Modelis
                  </label>
                  <select
                    value={searchModel}
                    onChange={(e) => setSearchModel(e.target.value)}
                    disabled={!searchManufacturer}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-black focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">Pasirinkite</option>
                    {searchManufacturer &&
                      popularModels[searchManufacturer]?.map((model) => (
                        <option key={model} value={model}>
                          {model}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition flex items-center justify-center space-x-2"
                  >
                    <Search className="w-5 h-5" />
                    <span>Ieškoti</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Featured Sale Items */}
      <section className="py-16 bg-gradient-to-br from-red-50 to-orange-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <Tag className="w-8 h-8 text-red-600" />
                <h2 className="text-3xl font-bold text-gray-900">Akcijos</h2>
              </div>
              <p className="text-gray-600">Išskirtiniai pasiūlymai šį mėnesį</p>
            </div>
            <Link
              to="/products?sale=true"
              className="hidden md:flex items-center space-x-2 text-black hover:text-gray-700 transition"
            >
              <span>Visos akcijos</span>
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Sale Card 1 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition group">
              <div className="relative">
                <img
                  src="https://skelbiu-img.dgn.lt/1_5_4246447153/fuchs-made-in-germany-tepalai-alyva.jpg"
                  alt="Sale"
                  className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                  -11%
                </div>
              </div>
              <div className="p-6">
                <p className="text-sm text-gray-500 mb-1">CASTROL</p>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Variklio alyva 5W-30
                </h3>
                <div className="flex items-baseline space-x-2 mb-4">
                  <span className="text-2xl font-bold text-gray-900">€28.99</span>
                  <span className="text-lg text-gray-400 line-through">€32.50</span>
                </div>
                <Link
                  to="/products/prod-2"
                  className="block w-full bg-black text-white text-center py-3 rounded-lg hover:bg-gray-800 transition"
                >
                  Žiūrėti
                </Link>
              </div>
            </div>

            {/* Sale Card 2 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition group">
              <div className="relative">
                <img
                  src="https://www.trodo.lt/media/magefan_blog/car_clutch_main_parts_trodo.png"
                  alt="Sale"
                  className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                  -10%
                </div>
              </div>
              <div className="p-6">
                <p className="text-sm text-gray-500 mb-1">LUK</p>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Sankabos komplektas
                </h3>
                <div className="flex items-baseline space-x-2 mb-4">
                  <span className="text-2xl font-bold text-gray-900">€219.99</span>
                  <span className="text-lg text-gray-400 line-through">€245.00</span>
                </div>
                <Link
                  to="/products/prod-8"
                  className="block w-full bg-black text-white text-center py-3 rounded-lg hover:bg-gray-800 transition"
                >
                  Žiūrėti
                </Link>
              </div>
            </div>

            {/* Sale Card 3 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition group">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1615906655593-ad0386982a0f?w=800"
                  alt="Sale"
                  className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                  -11%
                </div>
              </div>
              <div className="p-6">
                <p className="text-sm text-gray-500 mb-1">GATES</p>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Paskirstymo diržas
                </h3>
                <div className="flex items-baseline space-x-2 mb-4">
                  <span className="text-2xl font-bold text-gray-900">€69.99</span>
                  <span className="text-lg text-gray-400 line-through">€78.50</span>
                </div>
                <Link
                  to="/products/prod-12"
                  className="block w-full bg-black text-white text-center py-3 rounded-lg hover:bg-gray-800 transition"
                >
                  Žiūrėti
                </Link>
              </div>
            </div>
          </div>

          <Link
            to="/products?sale=true"
            className="md:hidden flex items-center justify-center space-x-2 text-black hover:text-gray-700 transition mt-8"
          >
            <span>Visos akcijos</span>
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Pagrindinės kategorijos
            </h2>
            <p className="text-xl text-gray-600">
              Raskite reikiamas detales pagal kategoriją
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.name}
                  to={`/products?category=${category.name}`}
                  className="group bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <Icon className="w-6 h-6 text-white" />
                        <h3 className="text-xl font-bold text-white">{category.name}</h3>
                      </div>
                      <p className="text-sm text-gray-200">{category.description}</p>
                    </div>
                  </div>
                  <div className="p-4 bg-white group-hover:bg-gray-50 transition">
                    <div className="flex items-center justify-between text-black">
                      <span className="font-medium">Žiūrėti produktus</span>
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Manufacturers */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Populiariausi gamintojai
            </h2>
            <p className="text-xl text-gray-600">
              Detalės automobilių markėms
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {manufacturers.map((manufacturer) => (
              <Link
                key={manufacturer}
                to={`/products?manufacturer=${manufacturer}`}
                className="bg-gray-50 rounded-xl p-6 flex items-center justify-center hover:bg-black hover:text-white transition group shadow-md"
              >
                <span className="text-lg font-bold text-center">{manufacturer}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-white text-black w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wrench className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">Originali kokybė</h3>
                <p className="text-gray-400">
                  Tik patikimų gamintojų detalės iš AD Baltic
                </p>
            </div>
            <div className="text-center">
              <div className="bg-white text-black w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">Greitas pristatymas</h3>
              <p className="text-gray-400">
                Omniva ir DPD pristatymas 1-3 dienomis
              </p>
            </div>
            <div className="text-center">
              <div className="bg-white text-black w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">Saugus mokėjimas</h3>
              <p className="text-gray-400">
                Mokėkite Stripe sistema - saugiai ir patikimai
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
