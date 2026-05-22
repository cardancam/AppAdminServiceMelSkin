const db = require('../config/db');

const obtenerPerfil = async (id) => {
    const { rows } = await db.query(
        'SELECT id, nombre, apellido, email, telefono, fecha_registro FROM clientes WHERE id = $1',
        [id]
    );
    return rows[0];
};

const actualizarPerfil = async (id, datos) => {
    const campos = [];
    const valores = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(datos)) {
        if (value !== undefined && key !== 'password') {
            campos.push(`${key} = $${paramIndex}`);
            valores.push(value);
            paramIndex++;
        }
    }

    if (campos.length === 0) return false;

    valores.push(id);
    const sql = `UPDATE clientes SET ${campos.join(', ')} WHERE id = $${paramIndex}`;
    const { rowCount } = await db.query(sql, valores);
    return rowCount > 0;
};

const cambiarPassword = async (id, password_hash) => {
    const { rowCount } = await db.query(
        'UPDATE clientes SET password_hash = $1 WHERE id = $2',
        [password_hash, id]
    );
    return rowCount > 0;
};

const obtenerTodosClientes = async () => {
    const { rows } = await db.query(
        'SELECT id, nombre, apellido, email, telefono, fecha_registro, activo FROM clientes ORDER BY fecha_registro DESC'
    );
    return rows;
};

module.exports = {
    obtenerPerfil,
    actualizarPerfil,
    cambiarPassword,
    obtenerTodosClientes
};
