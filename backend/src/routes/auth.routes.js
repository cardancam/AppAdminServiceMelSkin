const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');

const { register, login } = require('../controllers/auth.controller');

router.post('/register',
    [
        body('nombre').trim().notEmpty().withMessage('Nombre requerido'),
        body('apellido').trim().notEmpty().withMessage('Apellido requerido'),
        body('email').isEmail().withMessage('Email inválido'),
        body('telefono').trim().notEmpty().withMessage('Teléfono requerido'),
        body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
    ],
    validate,
    register
);

router.post('/login',
    [
        body('email').isEmail().withMessage('Email inválido'),
        body('password').notEmpty().withMessage('Contraseña requerida')
    ],
    validate,
    login
);

module.exports = router;
