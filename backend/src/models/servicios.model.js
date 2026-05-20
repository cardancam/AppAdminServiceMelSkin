const db = require('../config/db');

const obtenerServicios = (callback) => {

    const sql = 'SELECT * FROM servicios';

    db.query(sql, callback);
};

module.exports = {
    obtenerServicios
};