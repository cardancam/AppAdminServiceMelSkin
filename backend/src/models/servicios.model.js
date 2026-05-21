const db = require('../config/db');

const obtenerServicios = async (filtro = {}) => {
    let sql = 'SELECT * FROM servicios WHERE activo = true';
    const params = [];

    if (filtro.categoria) {
        sql += ' AND categoria = $' + (params.length + 1);
        params.push(filtro.categoria);
    }

    sql += ' ORDER BY categoria, nombre';

    const { rows } = await db.query(sql, params);
    return rows;
};

const obtenerServicioPorId = async (id) => {
    const { rows } = await db.query('SELECT * FROM servicios WHERE id = $1', [id]);
    return rows[0];
};

const crearServicio = async (datos) => {
    const { nombre, descripcion, precio, duracion_minutos, categoria, imagen_url } = datos;
    const { rows } = await db.query(
        'INSERT INTO servicios (nombre, descripcion, precio, duracion_minutos, categoria, imagen_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
        [nombre, descripcion, precio, duracion_minutos, categoria, imagen_url]
    );
    return rows[0].id;
};

const actualizarServicio = async (id, datos) => {
    const campos = [];
    const valores = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(datos)) {
        if (value !== undefined) {
            campos.push(`${key} = $${paramIndex}`);
            valores.push(value);
            paramIndex++;
        }
    }

    if (campos.length === 0) return false;

    valores.push(id);
    const sql = `UPDATE servicios SET ${campos.join(', ')} WHERE id = $${paramIndex}`;
    const { rowCount } = await db.query(sql, valores);
    return rowCount > 0;
};

const eliminarServicio = async (id) => {
    const { rowCount } = await db.query('UPDATE servicios SET activo = false WHERE id = $1', [id]);
    return rowCount > 0;
};

const obtenerCategorias = async () => {
    const { rows } = await db.query('SELECT DISTINCT categoria FROM servicios WHERE activo = true ORDER BY categoria');
    return rows.map(r => r.categoria);
};

module.exports = {
    obtenerServicios,
    obtenerServicioPorId,
    crearServicio,
    actualizarServicio,
    eliminarServicio,
    obtenerCategorias
};
