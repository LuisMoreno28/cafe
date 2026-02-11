import mongoose from 'mongoose';

const saleSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },

  products: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 1
      },
      price: { 
        // 💾 Precio histórico al momento de la compra
        type: Number,
        required: true
      }
    }
  ],

  // 💰 SUBTOTAL sin descuento
  total: {
    type: Number,
    required: true
  },

  // 🏷️ % de descuento aplicado (0, 5, 10, 15)
  discountRate: {
    type: Number,
    default: 0
  },

  // 💸 Dinero descontado
  discountAmount: {
    type: Number,
    default: 0
  },

  // 💳 Total FINAL pagado
  finalTotal: {
    type: Number,
    required: true
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Sale', saleSchema);
