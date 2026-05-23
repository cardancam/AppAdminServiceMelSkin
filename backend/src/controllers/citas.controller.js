const citasModel = require('../models/citas.model');

const crearCita = async (req, res, next) => {
    try {
        const { servicio_id, fecha, hora, notas } = req.body;
        const cliente_id = req.user.id;

        const disponible = await citasModel.verificarDisponibilidad(fecha, hora, servicio_id);
        if (!disponible) {
            return res.status(409).json({ error: 'Horario no disponible' });
        }

        const id = await citasModel.crearCita({ cliente_id, servicio_id, fecha, hora, notas });
        res.status(201).json({ message: 'Cita agendada', id });
    } catch (err) {
        next(err);
    }
};

const getMisCitas = async (req, res, next) => {
    try {
        const citas = await citasModel.obtenerCitasPorCliente(req.user.id);
        res.json(citas);
    } catch (err) {
        next(err);
    }
};

const cancelarCita = async (req, res, next) => {
    try {
        const cita = await citasModel.obtenerCitaPorId(req.params.id);
        if (!cita) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }

        const esAdmin = req.user.rol === 'admin';
        const esPropietario = String(cita.cliente_id) === String(req.user.id);
        if (!esAdmin && !esPropietario) {
            return res.status(403).json({ error: 'No tienes permisos para cancelar esta cita' });
        }

        const cancelado = await citasModel.cancelarCita(req.params.id, req.user.id, esAdmin);
        if (!cancelado) {
            return res.status(404).json({ error: 'No se puede cancelar esta cita' });
        }
        res.json({ message: 'Cita cancelada' });
    } catch (err) {
        next(err);
    }
};

const getTodasCitas = async (req, res, next) => {
    try {
        const filtro = {
            estado: req.query.estado,
            fecha: req.query.fecha
        };
        const citas = await citasModel.obtenerTodasCitas(filtro);
        res.json(citas);
    } catch (err) {
        next(err);
    }
};

const actualizarCita = async (req, res, next) => {
    try {
        const { servicio_id, fecha, hora, notas } = req.body;
        const cita = await citasModel.obtenerCitaPorId(req.params.id);
        if (!cita) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }

        const esAdmin = req.user.rol === 'admin';
        const esPropietario = String(cita.cliente_id) === String(req.user.id);
        if (!esAdmin && !esPropietario) {
            return res.status(403).json({ error: 'No tienes permisos para editar esta cita' });
        }

        if (cita.estado === 'cancelada') {
            return res.status(400).json({ error: 'No se puede editar una cita cancelada' });
        }

        const cambios = {};
        if (servicio_id !== undefined) cambios.servicio_id = servicio_id;
        if (fecha !== undefined) cambios.fecha = fecha;
        if (hora !== undefined) cambios.hora = hora;
        if (notas !== undefined) cambios.notas = notas;

        if (Object.keys(cambios).length === 0) {
            return res.status(400).json({ error: 'No hay datos para actualizar' });
        }

        const fechaFinal = cambios.fecha || cita.fecha;
        const horaFinal = cambios.hora || cita.hora;
        const servicioFinal = cambios.servicio_id || cita.servicio_id;

        if (fechaFinal !== cita.fecha || horaFinal !== cita.hora || servicioFinal !== cita.servicio_id) {
            const disponible = await citasModel.verificarDisponibilidadEdicion(req.params.id, fechaFinal, horaFinal, servicioFinal);
            if (!disponible) {
                return res.status(409).json({ error: 'Horario no disponible para la actualización' });
            }
        }

        const actualizado = await citasModel.actualizarCita(req.params.id, cambios);
        if (!actualizado) {
            return res.status(404).json({ error: 'No se pudo actualizar la cita' });
        }

        res.json({ message: 'Cita actualizada' });
    } catch (err) {
        next(err);
    }
};

const actualizarEstadoCita = async (req, res, next) => {
    try {
        const { estado } = req.body;
        const cita = await citasModel.obtenerCitaPorId(req.params.id);
        if (!cita) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }

        const esAdmin = req.user.rol === 'admin';
        const esPropietario = String(cita.cliente_id) === String(req.user.id);
        if (!esAdmin && !esPropietario) {
            return res.status(403).json({ error: 'No tienes permisos para actualizar el estado de esta cita' });
        }

        const actualizado = await citasModel.actualizarEstadoCita(req.params.id, estado);
        if (!actualizado) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }
        res.json({ message: 'Estado actualizado' });
    } catch (err) {
        next(err);
    }
};

const getHorariosDisponibles = async (req, res, next) => {
    try {
        const { fecha, servicio_id } = req.query;
        if (!fecha || !servicio_id) {
            return res.status(400).json({ error: 'Fecha y servicio_id son requeridos' });
        }
        const horarios = await citasModel.obtenerHorariosDisponibles(fecha, servicio_id);
        res.json(horarios);
    } catch (err) {
        next(err);
    }
};

module.exports = {
    crearCita,
    getMisCitas,
    cancelarCita,
    getTodasCitas,
    actualizarCita,
    actualizarEstadoCita,
    getHorariosDisponibles
};
