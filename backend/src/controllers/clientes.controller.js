const bcrypt = require('bcryptjs');
const clienteModel = require('../models/clientes.model');

const getMiPerfil = async (req, res, next) => {
    try {
        const perfil = await clienteModel.obtenerPerfil(req.user.id);
        if (!perfil) {
            return res.status(404).json({ error: 'Perfil no encontrado' });
        }
        res.json(perfil);
    } catch (err) {
        next(err);
    }
};

const actualizarMiPerfil = async (req, res, next) => {
    try {
        const actualizado = await clienteModel.actualizarPerfil(req.user.id, req.body);
        if (!actualizado) {
            return res.status(404).json({ error: 'Cliente no encontrado' });
        }
        res.json({ message: 'Perfil actualizado' });
    } catch (err) {
        next(err);
    }
};

const cambiarMiPassword = async (req, res, next) => {
    try {
        const { password_actual, password_nuevo } = req.body;
        const { rows } = await require('../config/db').query('SELECT password_hash FROM clientes WHERE id = $1', [req.user.id]);

        if (!rows.length) {
            return res.status(404).json({ error: 'Cliente no encontrado' });
        }

        const passwordValido = await bcrypt.compare(password_actual, rows[0].password_hash);

        if (!passwordValido) {
            return res.status(401).json({ error: 'Contraseña actual incorrecta' });
        }

        const password_hash = await bcrypt.hash(password_nuevo, 10);
        await clienteModel.cambiarPassword(req.user.id, password_hash);

        res.json({ message: 'Contraseña actualizada' });
    } catch (err) {
        next(err);
    }
};

const getTodosClientes = async (req, res, next) => {
    try {
        const clientes = await clienteModel.obtenerTodosClientes();
        res.json(clientes);
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getMiPerfil,
    actualizarMiPerfil,
    cambiarMiPassword,
    getTodosClientes
};
