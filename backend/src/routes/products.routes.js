import express from 'express';
import Product from '../models/product.model.js';
import {authMiddleware} from '../middlewares/auth.middleware.js';
import adminMiddleware from '../middlewares/admin.middleware.js';

const router = express.Router();

/**
 * GET /api/products
 * Público
 */
/**
 * GET /api/products
 * Público
 * Soporta paginación opcional:
 *   /api/products?page=1&limit=10
 */
router.get('/', async (req, res) => {
  try {
    const { page, limit } = req.query;

    // 🧠 Si NO hay paginación → comportamiento actual (NO se rompe nada)
    if (!page && !limit) {
      const products = await Product.find();
      return res.json(products);
    }

    // 🧠 Si hay paginación → activarla
    const pageNumber = parseInt(page) || 1;
    const limitNumber = parseInt(limit) || 10;
    const skip = (pageNumber - 1) * limitNumber;

    const products = await Product.find()
      .skip(skip)
      .limit(limitNumber);

    const total = await Product.countDocuments();

    res.json({
      products,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber)
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error fetching products'
    });
  }
});


// Crear producto
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, price, stock } = req.body;

    // 🚨 VALIDACIONES
    if (!name || price == null || stock == null) {
      return res.status(400).json({ message: 'Datos incompletos' });
    }

    if (price <= 0) {
      return res.status(400).json({
        message: 'El precio debe ser mayor a 0'
      });
    }

    if (stock < 0) {
      return res.status(400).json({
        message: 'El stock no puede ser negativo'
      });
    }

    const product = await Product.create(req.body);
    res.status(201).json(product);

  } catch (error) {
    res.status(500).json({ message: 'Error creando producto' });
  }
});


router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { price, stock } = req.body;

    if (price <= 0) {
      return res.status(400).json({
        message: 'El precio debe ser mayor a 0'
      });
    }

    if (stock < 0) {
      return res.status(400).json({
        message: 'El stock no puede ser negativo'
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(product);

  } catch (error) {
    res.status(500).json({ message: 'Error actualizando producto' });
  }
});


/**
 * DELETE /api/products/:id
 * Solo ADMIN
 */
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Producto eliminado' });
  } catch (error) {
    res.status(500).json({
      message: 'Error eliminando producto'
    });
  }
});

export default router;
