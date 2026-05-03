import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/authMiddleware.js';
import { supabaseAdmin } from '../db/supabase.js';

const router = Router();

// Map DB row (snake_case) to API response (camelCase)
const toOrder = (row) => ({
  id: row.id,
  userId: row.user_id,
  userEmail: row.user_email,
  items: row.items,
  totalAmount: row.total_amount,
  shippingInfo: row.shipping_info,
  notes: row.notes,
  status: row.status,
  paymentIntentId: row.payment_intent_id,
  paymentStatus: row.payment_status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

// POST /api/orders
router.post('/', requireAuth, async (req, res) => {
  try {
    const orderId = `order-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
    const { items, totalAmount, shippingInfo, notes } = req.body;

    const { data, error } = await supabaseAdmin
      .from('orders')
      .insert({
        id: orderId,
        user_id: req.user.id,
        user_email: req.user.email,
        items,
        total_amount: totalAmount,
        shipping_info: shippingInfo,
        notes: notes || null,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ order: toOrder(data) });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// GET /api/orders
router.get('/', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ orders: data.map(toOrder) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get orders' });
  }
});

// GET /api/orders/admin/all — admin: all orders
router.get('/admin/all', requireAdmin, async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ orders: data.map(toOrder) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get orders' });
  }
});

// GET /api/orders/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Order not found' });
    if (data.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    res.json({ order: toOrder(data) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get order' });
  }
});

// POST /api/orders/:id/payment
router.post('/:id/payment', requireAuth, async (req, res) => {
  try {
    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('orders')
      .select('user_id')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !existing) return res.status(404).json({ error: 'Order not found' });
    if (existing.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const { paymentIntentId, status } = req.body;

    const { data, error } = await supabaseAdmin
      .from('orders')
      .update({
        payment_intent_id: paymentIntentId,
        payment_status: status,
        status: status === 'succeeded' ? 'paid' : 'payment_failed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.json({ order: toOrder(data) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update payment' });
  }
});

// POST /api/payment/create-intent — exported for use in server.js
export const createPaymentIntent = async (req, res) => {
  try {
    const { amount, orderId } = req.body;
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return res.status(500).json({ error: 'Stripe is not configured' });
    }

    const { default: Stripe } = await import('stripe');
    const stripe = new Stripe(stripeKey);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'eur',
      metadata: { orderId, userId: req.user.id },
    });

    res.json({ clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id });
  } catch (err) {
    console.error('Create payment intent error:', err);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
};

export default router;
