import Customer from '../models/customer.model.js';

const adminMiddleware = async (req, res, next) => {
  try {
    // 👤 Usuario viene del authMiddleware (req.userId)
    const user = await Customer.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: 'Usuario no encontrado'
      });
    }

    // 🔐 Validar rol
    if (user.role !== 'admin') {
      return res.status(403).json({
        message: 'Acceso solo para administradores'
      });
    }

    // ✅ Es admin
    next();

  } catch (error) {
    console.error('Admin middleware error:', error);

    res.status(500).json({
      message: 'Error verificando permisos de administrador'
    });
  }
};

export default adminMiddleware;
