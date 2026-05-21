const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const {
    getMiPerfil,
    actualizarMiPerfil,
    cambiarMiPassword,
    getTodosClientes
} = require('../controllers/clientes.controller');

router.get('/perfil', authMiddleware, getMiPerfil);

router.put('/perfil',
    authMiddleware,
    [
        body('nombre').optional().trim().notEmpty().withMessage('Nombre no puede estar vacío'),
        body('apellido').optional().trim().notEmpty().withMessage('Apellido no puede estar vacío'),
        body('telefono').optional().trim().notEmpty().withMessage('Teléfono no puede estar vacío')
    ],
    validate,
    actualizarMiPerfil
);

router.put('/cambiar-password',
    authMiddleware,
    [
        body('password_actual').notEmpty().withMessage('Contraseña actual requerida'),
        body('password_nuevo').isLength({ min: 6 }).withMessage('La nueva contraseña debe tener al menos 6 caracteres')
    ],
    validate,
    cambiarMiPassword
);

router.get('/', authMiddleware, adminOnly, getTodosClientes);

module.exports = router;
