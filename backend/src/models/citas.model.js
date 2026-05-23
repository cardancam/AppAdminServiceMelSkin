const db = require('../config/db');

const crearCita = async (datos) => {
    const { cliente_id, servicio_id, fecha, hora, notas } = datos;
    const { rows } = await db.query(
        'INSERT INTO citas (cliente_id, servicio_id, fecha, hora, notas) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [cliente_id, servicio_id, fecha, hora, notas]
    );
    return rows[0].id;
};

const obtenerCitasPorCliente = async (clienteId) => {
    const { rows } = await db.query(
        `SELECT c.id, c.fecha, c.hora, c.estado, c.notas, c.created_at,
                s.nombre AS servicio_nombre, s.precio, s.duracion_minutos
         FROM citas c
         INNER JOIN servicios s ON c.servicio_id = s.id
         WHERE c.cliente_id = $1
         ORDER BY c.fecha DESC, c.hora DESC`,
        [clienteId]
    );
    return rows;
};

const obtenerCitaPorId = async (id) => {
    const { rows } = await db.query(
        `SELECT c.*, s.nombre AS servicio_nombre, s.precio, s.duracion_minutos,
                cl.nombre AS cliente_nombre, cl.apellido AS cliente_apellido, cl.email, cl.telefono
         FROM citas c
         INNER JOIN servicios s ON c.servicio_id = s.id
         INNER JOIN clientes cl ON c.cliente_id = cl.id
         WHERE c.id = $1`,
        [id]
    );
    return rows[0];
};

const actualizarEstadoCita = async (id, estado) => {
    const { rowCount } = await db.query(
        'UPDATE citas SET estado = $1 WHERE id = $2',
        [estado, id]
    );
    return rowCount > 0;
};

const cancelarCita = async (id, clienteId, esAdmin = false) => {
    if (esAdmin) {
        const { rowCount } = await db.query(
            `UPDATE citas SET estado = 'cancelada' WHERE id = $1 AND estado != 'cancelada'`,
            [id]
        );
        return rowCount > 0;
    }

    const { rowCount } = await db.query(
        `UPDATE citas SET estado = 'cancelada' WHERE id = $1 AND cliente_id = $2 AND estado != 'cancelada'`,
        [id, clienteId]
    );
    return rowCount > 0;
};

const actualizarCita = async (id, datos) => {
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
    const sql = `UPDATE citas SET ${campos.join(', ')} WHERE id = $${paramIndex}`;
    const { rowCount } = await db.query(sql, valores);
    return rowCount > 0;
};

const verificarDisponibilidadEdicion = async (id, fecha, hora, servicioId) => {
    const { rows: servicio } = await db.query('SELECT duracion_minutos FROM servicios WHERE id = $1', [servicioId]);
    if (!servicio.length) return false;

    const duracion = servicio[0].duracion_minutos;

    const { rows: citas } = await db.query(
        `SELECT COUNT(*) as count FROM citas
         WHERE fecha = $1 AND estado != 'cancelada'
         AND hora >= $2 AND hora < ($2::time + ($3 || ' minutes')::interval)
         AND id != $4`,
        [fecha, hora, duracion, id]
    );

    return parseInt(citas[0].count) === 0;
};

const obtenerTodasCitas = async (filtro = {}) => {
    let sql = `SELECT c.id, c.fecha, c.hora, c.estado, c.notas, c.created_at,
                      s.nombre AS servicio_nombre, s.precio,
                      cl.nombre AS cliente_nombre, cl.apellido AS cliente_apellido, cl.telefono
               FROM citas c
               INNER JOIN servicios s ON c.servicio_id = s.id
               INNER JOIN clientes cl ON c.cliente_id = cl.id
               WHERE 1=1`;
    const params = [];

    if (filtro.estado) {
        params.push(filtro.estado);
        sql += ` AND c.estado = $${params.length}`;
    }

    if (filtro.fecha) {
        params.push(filtro.fecha);
        sql += ` AND c.fecha = $${params.length}`;
    }

    sql += ' ORDER BY c.fecha DESC, c.hora DESC';

    const { rows } = await db.query(sql, params);
    return rows;
};

const verificarDisponibilidad = async (fecha, hora, servicioId) => {
    const { rows: servicio } = await db.query('SELECT duracion_minutos FROM servicios WHERE id = $1', [servicioId]);
    if (!servicio.length) return false;

    const duracion = servicio[0].duracion_minutos;

    const { rows: citas } = await db.query(
        `SELECT COUNT(*) as count FROM citas
         WHERE fecha = $1 AND estado != 'cancelada'
         AND hora >= $2 AND hora < ($2::time + ($3 || ' minutes')::interval)`,
        [fecha, hora, duracion]
    );

    return parseInt(citas[0].count) === 0;
};

const obtenerHorariosDisponibles = async (fecha, servicioId) => {
    const diaSemana = obtenerDiaSemana(fecha);

    const { rows: disponibilidad } = await db.query(
        'SELECT hora_apertura, hora_cierre FROM disponibilidad WHERE dia_semana = $1 AND activo = true',
        [diaSemana]
    );

    if (!disponibilidad.length) return [];

    const { rows: servicio } = await db.query('SELECT duracion_minutos FROM servicios WHERE id = $1', [servicioId]);
    if (!servicio.length) return [];

    const duracion = servicio[0].duracion_minutos;
    const apertura = disponibilidad[0].hora_apertura;
    const cierre = disponibilidad[0].hora_cierre;

    const { rows: citasOcupadas } = await db.query(
        `SELECT hora FROM citas WHERE fecha = $1 AND estado != 'cancelada'`,
        [fecha]
    );

    const horariosOcupados = citasOcupadas.map(c => {
        const h = typeof c.hora === 'string' ? c.hora.substring(0, 5) : c.hora.toTimeString().substring(0, 5);
        return h;
    });

    const horarios = generarIntervalos(apertura, cierre, duracion, horariosOcupados);
    return horarios;
};

const obtenerDiaSemana = (fecha) => {
    const dias = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
    const d = new Date(fecha + 'T12:00:00');
    return dias[d.getDay()];
};

const generarIntervalos = (apertura, cierre, duracion, ocupados) => {
    const intervalos = [];
    let actual = convertirAMinutos(apertura);
    const fin = convertirAMinutos(cierre);

    while (actual + duracion <= fin) {
        const horaStr = minutosAHora(actual);
        if (!ocupados.includes(horaStr)) {
            intervalos.push(horaStr);
        }
        actual += duracion;
    }

    return intervalos;
};

const convertirAMinutos = (time) => {
    if (typeof time === 'string') {
        const [h, m] = time.substring(0, 5).split(':').map(Number);
        return h * 60 + m;
    }
    return time.getHours() * 60 + time.getMinutes();
};

const minutosAHora = (minutos) => {
    const h = Math.floor(minutos / 60);
    const m = minutos % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

module.exports = {
    crearCita,
    obtenerCitasPorCliente,
    obtenerCitaPorId,
    actualizarEstadoCita,
    cancelarCita,
    actualizarCita,
    obtenerTodasCitas,
    verificarDisponibilidad,
    verificarDisponibilidadEdicion,
    obtenerHorariosDisponibles
};
