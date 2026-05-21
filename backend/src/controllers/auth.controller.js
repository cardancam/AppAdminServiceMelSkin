const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authModel = require('../models/auth.model');

const register = async (req, res, next) => {
    try {
        const { nombre, apellido, email, telefono, password } = req.body;

        const existente = await authModel.buscarClientePorEmail(email);
        if (existente) {
            return res.status(409).json({ error: 'El email ya está registrado' });
        }

        const password_hash = await bcrypt.hash(password, 10);
        const id = await authModel.crearCliente({ nombre, apellido, email, telefono, password_hash });

        const token = generarToken({ id, email, rol: 'cliente' });

        res.status(201).json({
            message: 'Registro exitoso',
            token,
            usuario: { id, nombre, apellido, email, telefono }
        });
    } catch (err) {
        next(err);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        let usuario = await authModel.buscarClientePorEmail(email);
        let rol = 'cliente';

        if (!usuario) {
            usuario = await authModel.buscarAdminPorEmail(email);
            rol = usuario ? usuario.rol : null;
        }

        if (!usuario) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const passwordValido = await bcrypt.compare(password, usuario.password_hash);
        if (!passwordValido) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const token = generarToken({
            id: usuario.id,
            email: usuario.email,
            rol
        });

        res.json({
            message: 'Login exitoso',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                apellido: usuario.apellido || '',
                email: usuario.email,
                rol
            }
        });
    } catch (err) {
        next(err);
    }
};

const generarToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

module.exports = { register, login };
