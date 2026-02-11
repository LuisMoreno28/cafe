import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Customer from '../models/customer.model.js';

const router = express.Router();

/* =========================
   Helper: limpiar teléfono
========================= */
function cleanPhone(phone) {
  if (!phone) return phone;

  return phone
    .replace(/\s+/g, '')
    .replace(/-/g, '')
    .replace(/[^\d]/g, '')
    .trim();
}

/**
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
  try {
    let { name, email, phone, password } = req.body;

    /* =========================
       Validaciones básicas
    ========================= */
    if (!name || !password || (!email && !phone)) {
      return res.status(400).json({
        message: 'Nombre, contraseña y (email o teléfono) son obligatorios'
      });
    }

    // Normalizar email
    if (email) {
      email = email.toLowerCase().trim();
    }

    // Limpiar teléfono
    if (phone) {
      phone = cleanPhone(phone);

      if (!/^\d{10}$/.test(phone)) {
        return res.status(400).json({
          message: 'El teléfono debe tener exactamente 10 dígitos'
        });
      }
    }

    /* =========================
       Verificar duplicados
    ========================= */

    if (email) {
      const emailExists = await Customer.findOne({ email });
      if (emailExists) {
        return res.status(400).json({
          message: 'El email ya está registrado'
        });
      }
    }

    if (phone) {
      const phoneExists = await Customer.findOne({ phone });
      if (phoneExists) {
        return res.status(400).json({
          message: 'El teléfono ya está registrado'
        });
      }
    }

    /* =========================
       Encriptar contraseña
    ========================= */
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    /* =========================
       Crear usuario
    ========================= */
    const customer = await Customer.create({
      name: name.trim(),
      email: email || undefined,
      phone: phone || undefined,
      password: hashedPassword
    });

    res.status(201).json({
      message: 'Registro exitoso',
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone
      }
    });

  } catch (error) {
    console.error(error);

    // 🔥 Manejar errores de validación del modelo
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: Object.values(error.errors)[0].message
      });
    }

    res.status(500).json({ message: 'Error del servidor' });
  }
});

/**
 * POST /api/auth/login
 * Login con email O teléfono
 */
router.post('/login', async (req, res) => {
  try {
    let { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        message: 'Proporciona email o teléfono y contraseña'
      });
    }

    identifier = identifier.trim();

    const isEmail = identifier.includes('@');

    let query;

    if (isEmail) {
      query = { email: identifier.toLowerCase() };
    } else {
      const clean = cleanPhone(identifier);

      if (!/^\d{10}$/.test(clean)) {
        return res.status(400).json({
          message: 'El teléfono debe tener 10 dígitos'
        });
      }

      query = { phone: clean };
    }

    const customer = await Customer.findOne(query);

    if (!customer) {
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      {
        id: customer._id,
        role: customer.role
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      message: 'Login exitoso',
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

export default router;
