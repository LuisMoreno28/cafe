import express from 'express';
import Cart from '../models/cart.model.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

/**
 * GET /api/cart
 * Obtener carrito del usuario
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const cart = await Cart.findOne({ customer: req.userId })
      .populate('items.product');

    if (!cart) {
      return res.json({ items: [] });
    }

    res.json({ items: cart.items });

  } catch (error) {
    res.status(500).json({ message: 'Error al obtener carrito' });
  }
});

/**
 * POST /api/cart
 * Guardar / actualizar carrito completo
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { items } = req.body;

    const cart = await Cart.findOneAndUpdate(
      { customer: req.userId },
      { items, updatedAt: new Date() },
      { upsert: true, new: true }
    ).populate('items.product');

    res.json({ items: cart.items });

  } catch (error) {
    res.status(500).json({ message: 'Error al guardar carrito' });
  }
});

/**
 * DELETE /api/cart
 * Vaciar carrito
 */
router.delete('/', authMiddleware, async (req, res) => {
  try {
    await Cart.findOneAndDelete({ customer: req.userId });

    res.json({ items: [] });

  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar carrito' });
  }
});

export default router;
