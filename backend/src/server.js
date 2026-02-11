import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import productsRoutes from './routes/products.routes.js';
import authRoutes from './routes/auth.routes.js'; 
import salesRoutes from './routes/sales.routes.js';
import cartRoutes from './routes/cart.routes.js';


dotenv.config();

const app = express();

// Middleware
app.use(express.json());

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// Rutas reales
app.use('/api/products', productsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/cart', cartRoutes);



// Mongo
mongoose
  .connect(process.env.DB_CONNECTION_STRING)
  .then(() => console.log('MongoDB conectado'))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
