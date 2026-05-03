import { Router } from 'express';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { supabaseAdmin } from '../db/supabase.js';

const router = Router();

// POST /api/supply — admin adds a new part
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, description, manufacturer, model, year, price, category } = req.body;

    if (!name || !manufacturer || !model || !year || price == null || !category) {
      return res.status(400).json({ error: 'name, manufacturer, model, year, price, and category are required' });
    }

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ error: 'price must be a valid positive number' });
    }

    const { data, error } = await supabaseAdmin
      .from('parts')
      .insert({
        name,
        description: description || '',
        manufacturer,
        model,
        year,
        price: parsedPrice,
        category,
        created_by: req.user.id,
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ part: data });
  } catch (err) {
    console.error('Add supply error:', err);
    res.status(500).json({ error: 'Failed to add part' });
  }
});

// GET /api/supply — list all parts from Supabase
router.get('/', async (req, res) => {
  try {
    const { manufacturer, model, year } = req.query;

    let query = supabaseAdmin.from('parts').select('*').order('created_at', { ascending: false });

    if (manufacturer) query = query.eq('manufacturer', manufacturer);
    if (model) query = query.eq('model', model);
    if (year) query = query.eq('year', year);

    const { data, error } = await query;
    if (error) throw error;

    res.json({ parts: data });
  } catch (err) {
    console.error('Get supply error:', err);
    res.status(500).json({ error: 'Failed to get parts' });
  }
});

export default router;
