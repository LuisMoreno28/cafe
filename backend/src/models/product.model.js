import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: String,
price: {
  type: Number,
  required: true,
  min: 0.01
},

stock: {
  type: Number,
  required: true,
  min: 0
},
  image: String,
  category: String
});

export default mongoose.model('Product', productSchema);
