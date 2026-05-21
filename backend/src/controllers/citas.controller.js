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
        const cancelado = await citasModel.cancelarCita(req.params.id, req.user.id);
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

const actualizarEstadoCita = async (req, res, next) => {
    try {
        const { estado } = req.body;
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
    actualizarEstadoCita,
    getHorariosDisponibles
};
