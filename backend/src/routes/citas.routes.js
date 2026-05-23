const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const {
    crearCita,
    getMisCitas,
    cancelarCita,
    getTodasCitas,
    actualizarCita,
    actualizarEstadoCita,
    getHorariosDisponibles
} = require('../controllers/citas.controller');

router.get('/disponibilidad', authMiddleware, getHorariosDisponibles);
router.get('/mis-citas', authMiddleware, getMisCitas);

router.post('/',
    authMiddleware,
    [
        body('servicio_id').isInt({ min: 1 }).withMessage('Servicio inválido'),
        body('fecha').isISO8601().withMessage('Fecha inválida'),
        body('hora').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Hora inválida (formato HH:MM)')
    ],
    validate,
    crearCita
);

router.put('/:id/cancelar', authMiddleware, cancelarCita);
router.delete('/:id', authMiddleware, cancelarCita);
router.put('/:id',
    authMiddleware,
    [
        body('servicio_id').optional().isInt({ min: 1 }).withMessage('Servicio inválido'),
        body('fecha').optional().isISO8601().withMessage('Fecha inválida'),
        body('hora').optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Hora inválida (formato HH:MM)'),
        body('notas').optional().isString().trim().escape()
    ],
    validate,
    actualizarCita
);
router.get('/', authMiddleware, adminOnly, getTodasCitas);
router.put('/:id/estado',
    authMiddleware,
    [
        body('estado').isIn(['pendiente', 'confirmada', 'cancelada', 'completada']).withMessage('Estado inválido')
    ],
    validate,
    actualizarEstadoCita
);

module.exports = router;
