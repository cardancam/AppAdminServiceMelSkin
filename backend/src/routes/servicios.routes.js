const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const {
    getServicios,
    getServicioPorId,
    crearServicio,
    actualizarServicio,
    eliminarServicio,
    getCategorias
} = require('../controllers/servicios.controller');

router.get('/', getServicios);
router.get('/categorias', getCategorias);
router.get('/:id', getServicioPorId);

router.post('/',
    authMiddleware,
    adminOnly,
    [
        body('nombre').trim().notEmpty().withMessage('Nombre requerido'),
        body('precio').isFloat({ min: 0 }).withMessage('Precio debe ser un número positivo'),
        body('duracion_minutos').isInt({ min: 1 }).withMessage('Duración debe ser un número entero positivo')
    ],
    validate,
    crearServicio
);

router.put('/:id',
    authMiddleware,
    adminOnly,
    [
        body('precio').optional().isFloat({ min: 0 }).withMessage('Precio debe ser un número positivo'),
        body('duracion_minutos').optional().isInt({ min: 1 }).withMessage('Duración debe ser un número entero positivo')
    ],
    validate,
    actualizarServicio
);

router.delete('/:id', authMiddleware, adminOnly, eliminarServicio);

module.exports = router;
