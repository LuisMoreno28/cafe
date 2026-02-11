import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: {
  type: String,
  required: true,
  trim: true,
  minlength: 3,
  maxlength: 50,
  validate: {
    validator: function(v) {
      return /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/.test(v);
    },
    message: 'El nombre solo puede contener letras y espacios'
  }
},


    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,

      // 🔎 Validación de formato real
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Email inválido'
      ]
    },

    phone: {
      type: String,
      unique: true,
      sparse: true,

      // 🔄 Limpia el número antes de guardarlo
      set: function (v) {
        if (!v) return v;

        return v
          .replace(/\s+/g, '')   // quitar espacios
          .replace(/-/g, '')     // quitar guiones
          .replace(/[^\d]/g, ''); // quitar cualquier cosa que no sea número
      },

      // 🔎 Validar que queden EXACTAMENTE 10 dígitos
      validate: {
        validator: function (v) {
          if (!v) return true; // opcional (porque puede registrarse con email)
          return /^\d{10}$/.test(v);
        },
        message: 'El teléfono debe tener exactamente 10 dígitos'
      }
    },

    password: {
      type: String,
      required: true
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    }
  },
  { timestamps: true }
);

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;
