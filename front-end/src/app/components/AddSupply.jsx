import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const MANUFACTURERS = ['Audi', 'BMW', 'Mercedes-Benz', 'Volkswagen', 'Opel', 'Toyota', 'Ford', 'Renault', 'Peugeot', 'Kita'];

const MODELS = {
  'Audi': ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'TT', 'R8'],
  'BMW': ['1 Series', '2 Series', '3 Series', '4 Series', '5 Series', '6 Series', '7 Series', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'Z4', 'M3', 'M5'],
  'Mercedes-Benz': ['A-Class', 'B-Class', 'C-Class', 'E-Class', 'S-Class', 'CLA', 'CLS', 'GLA', 'GLB', 'GLC', 'GLE', 'GLS', 'Sprinter', 'Vito'],
  'Volkswagen': ['Polo', 'Golf 5', 'Golf 6', 'Golf 7', 'Golf 8', 'Passat', 'Tiguan', 'Touareg', 'Caddy', 'Transporter', 'Sharan', 'Touran'],
  'Opel': ['Corsa', 'Astra', 'Insignia', 'Zafira', 'Vectra', 'Mokka', 'Crossland', 'Grandland', 'Meriva'],
  'Toyota': ['Yaris', 'Corolla', 'Auris', 'Avensis', 'Camry', 'RAV4', 'Land Cruiser', 'Hilux', 'Prius', 'C-HR'],
  'Ford': ['Fiesta', 'Focus', 'Mondeo', 'Puma', 'Kuga', 'Explorer', 'Mustang', 'Transit', 'Ranger', 'Galaxy'],
  'Renault': ['Clio', 'Megane', 'Laguna', 'Scenic', 'Captur', 'Kadjar', 'Koleos', 'Trafic', 'Master'],
  'Peugeot': ['206', '207', '208', '301', '307', '308', '406', '407', '508', '2008', '3008', '5008'],
  'Kita': [],
};

const CATEGORIES = [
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

export function AddSupply() {
  const { accessToken, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    manufacturer: '',
    model: '',
    year: '',
    price: '',
    name: '',
    description: '',
    category: '',
  });

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center">
        <p className="text-red-600 font-semibold">Prieiga neleista. Tik administratoriai.</p>
      </div>
    );
  }

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/supply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          ...form,
          price: parseFloat(form.price),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Klaida');
      toast.success('Detalė sėkmingai pridėta!');
      setForm({ manufacturer: '', model: '', year: '', price: '', name: '', description: '', category: '' });
    } catch (err) {
      toast.error(err.message || 'Nepavyko pridėti detalės');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Pridėti detalę</h1>
        <button
          onClick={() => navigate('/products')}
          className="text-sm text-gray-500 hover:text-black transition"
        >
          ← Grįžti į produktus
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-6 space-y-5 shadow-sm">
        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kategorija <span className="text-red-500">*</span>
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="">Pasirinkite kategoriją...</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Manufacturer */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Gamintojas <span className="text-red-500">*</span>
          </label>
          <select
            name="manufacturer"
            value={form.manufacturer}
            onChange={(e) => setForm(prev => ({ ...prev, manufacturer: e.target.value, model: '' }))}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="">Pasirinkite gamintoją...</option>
            {MANUFACTURERS.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* Model */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Modelis <span className="text-red-500">*</span>
          </label>
          <select
            name="model"
            value={form.model}
            onChange={handleChange}
            required
            disabled={!form.manufacturer}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">Pasirinkite modelį...</option>
            {form.manufacturer && (MODELS[form.manufacturer] || []).map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* Year */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Metai <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="year"
            value={form.year}
            onChange={handleChange}
            required
            placeholder="pvz. 2015-2020"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        {/* Part name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Detalės pavadinimas <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="pvz. Priekinės stabdžių trinkelės"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kaina (€) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            placeholder="0.00"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Aprašymas
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            placeholder="Trumpas detalės aprašymas..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition disabled:opacity-50"
        >
          {loading ? 'Saugoma...' : 'Pridėti detalę'}
        </button>
      </form>
    </div>
  );
}
