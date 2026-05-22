const servicioModel = require('../models/servicios.model');

const getServicios = async (req, res, next) => {
    try {
        const filtro = { categoria: req.query.categoria };
        const servicios = await servicioModel.obtenerServicios(filtro);
        res.json(servicios);
    } catch (err) {
        next(err);
    }
};

const getServicioPorId = async (req, res, next) => {
    try {
        const servicio = await servicioModel.obtenerServicioPorId(req.params.id);
        if (!servicio) {
            return res.status(404).json({ error: 'Servicio no encontrado' });
        }
        res.json(servicio);
    } catch (err) {
        next(err);
    }
};

const crearServicio = async (req, res, next) => {
    try {
        const id = await servicioModel.crearServicio(req.body);
        res.status(201).json({ message: 'Servicio creado', id });
    } catch (err) {
        next(err);
    }
};

const actualizarServicio = async (req, res, next) => {
    try {
        const actualizado = await servicioModel.actualizarServicio(req.params.id, req.body);
        if (!actualizado) {
            return res.status(404).json({ error: 'Servicio no encontrado' });
        }
        res.json({ message: 'Servicio actualizado' });
    } catch (err) {
        next(err);
    }
};

const eliminarServicio = async (req, res, next) => {
    try {
        const eliminado = await servicioModel.eliminarServicio(req.params.id);
        if (!eliminado) {
            return res.status(404).json({ error: 'Servicio no encontrado' });
        }
        res.json({ message: 'Servicio eliminado' });
    } catch (err) {
        next(err);
    }
};

const getCategorias = async (req, res, next) => {
    try {
        const categorias = await servicioModel.obtenerCategorias();
        res.json(categorias);
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getServicios,
    getServicioPorId,
    crearServicio,
    actualizarServicio,
    eliminarServicio,
    getCategorias
};
