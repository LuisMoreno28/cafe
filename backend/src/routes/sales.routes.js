import express from 'express';
import Sale from '../models/sale.model.js';
import Product from '../models/product.model.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

/**
 * 🎯 Calcular % descuento según compras previas
 */
function getDiscountRate(purchasesCount) {
  if (purchasesCount === 0) return 0;   // Cliente nuevo
  if (purchasesCount <= 3) return 5;    // 1–3 compras
  if (purchasesCount <= 7) return 10;   // 4–7 compras
  return 15;                            // 8+ VIP
}

/**
 * POST /api/sales
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Carrito vacío' });
    }

    let total = 0;
    const saleProducts = [];

    // 🔍 Validar productos
    for (const item of items) {
      const product = await Product.findById(item.product);

      if (!product) {
        return res.status(404).json({
          message: 'Producto no encontrado'
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Stock insuficiente para ${product.name}`
        });
      }

      total += product.price * item.quantity;

      saleProducts.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price
      });
    }

    /**
     * 🧠 Cuántas compras ha hecho el cliente
     */
    const purchasesCount = await Sale.countDocuments({
      customer: req.userId
    });

    /**
     * 🏷️ Calcular descuento
     */
    const discountRate = getDiscountRate(purchasesCount);
    const discountAmount = total * (discountRate / 100);
    const finalTotal = total - discountAmount;

    /**
     * 🧾 Crear venta
     */
    const sale = await Sale.create({
      customer: req.userId,
      products: saleProducts,
      total,
      discountRate,
      discountAmount,
      finalTotal
    });

    /**
     * 📉 Descontar stock
     */
    for (const item of items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity } }
      );
    }

    res.status(201).json({
      message: 'Venta registrada correctamente',
      sale
    });

  } catch (error) {
    console.error('Error al crear venta:', error);
    res.status(500).json({
      message: 'Error interno al registrar la venta'
    });
  }
});

/**
 * GET /api/sales/my
 */
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const sales = await Sale.find({ customer: req.userId })
      .populate('products.product', 'name image')
      .sort({ createdAt: -1 });

    res.json(sales);

  } catch (error) {
    console.error('Error al obtener historial:', error);
    res.status(500).json({
      message: 'Error al obtener historial de compras'
    });
  }
});

/**
 * GET /api/sales/:id
 */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('products.product', 'name image price')
      .populate('customer', 'name email');

    if (!sale) {
      return res.status(404).json({
        message: 'Compra no encontrada'
      });
    }

    if (sale.customer._id.toString() !== req.userId) {
      return res.status(403).json({
        message: 'No autorizado para ver esta compra'
      });
    }

    res.json(sale);

  } catch (error) {
    console.error('Error al obtener detalle:', error);
    res.status(500).json({
      message: 'Error al obtener detalle de la compra'
    });
  }
});

export default router;
