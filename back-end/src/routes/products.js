import { Router } from 'express';
import { supabaseAdmin } from '../db/supabase.js';

const router = Router();

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { manufacturer, model, category } = req.query;

    let query = supabaseAdmin.from('parts').select('*').order('created_at', { ascending: false });

    if (manufacturer) query = query.eq('manufacturer', manufacturer);
    if (model) query = query.eq('model', model);
    if (category) query = query.eq('category', category);

    const { data: parts, error } = await query;
    if (error) throw error;

    const products = (parts || []).map(p => ({
      id: p.id,
      name: p.name,
      description: p.description || '',
      manufacturer: p.manufacturer,
      model: p.model,
      models: [p.model],
      year: p.year,
      years: [p.year],
      price: parseFloat(p.price),
      category: p.category,
      stock: 1,
      brand: p.manufacturer,
      sku: `PART-${p.id.slice(0, 8).toUpperCase()}`,
      compatible: [`${p.manufacturer} ${p.model}`],
      image: null,
    }));

    res.json({ products });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ error: 'Failed to get products' });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const { data: part, error } = await supabaseAdmin
      .from('parts')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !part) return res.status(404).json({ error: 'Product not found' });

    const product = {
      id: part.id,
      name: part.name,
      description: part.description || '',
      manufacturer: part.manufacturer,
      model: part.model,
      models: [part.model],
      year: part.year,
      years: [part.year],
      price: parseFloat(part.price),
      category: part.category,
      stock: 1,
      brand: part.manufacturer,
      sku: `PART-${part.id.slice(0, 8).toUpperCase()}`,
      compatible: [`${part.manufacturer} ${part.model}`],
      image: null,
    };

    res.json({ product });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get product' });
  }
});

export default router;
