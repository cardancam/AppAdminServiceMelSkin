const db = require('../config/db');

const buscarClientePorEmail = async (email) => {
    const { rows } = await db.query('SELECT * FROM clientes WHERE email = $1 AND activo = true', [email]);
    return rows[0];
};

const buscarAdminPorEmail = async (email) => {
    const { rows } = await db.query('SELECT * FROM administradores WHERE email = $1', [email]);
    return rows[0];
};

const crearCliente = async (datos) => {
    const { nombre, apellido, email, telefono, password_hash } = datos;
    const { rows } = await db.query(
        'INSERT INTO clientes (nombre, apellido, email, telefono, password_hash) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [nombre, apellido, email, telefono, password_hash]
    );
    return rows[0].id;
};

const buscarClientePorId = async (id) => {
    const { rows } = await db.query('SELECT id, nombre, apellido, email, telefono, fecha_registro FROM clientes WHERE id = $1', [id]);
    return rows[0];
};

module.exports = {
    buscarClientePorEmail,
    buscarAdminPorEmail,
    crearCliente,
    buscarClientePorId
};
