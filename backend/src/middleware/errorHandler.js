const errorHandler = (err, req, res, next) => {
    console.error(err.stack);

    if (err.code === '23505') {
        return res.status(409).json({ error: 'El registro ya existe' });
    }

    if (err.code === '23503') {
        return res.status(400).json({ error: 'Referencia a registro inexistente' });
    }

    if (err.code === '23502') {
        return res.status(400).json({ error: 'Campo requerido faltante' });
    }

    const status = err.status || 500;
    const message = err.message || 'Error interno del servidor';

    res.status(status).json({ error: message });
};

module.exports = errorHandler;
