const servicioModel = require('../models/servicios.model');

const getServicios = (req, res) => {

    servicioModel.obtenerServicios((err, results) => {

        if(err){
            return res.status(500).json(err);
        }

        res.json(results);
    });
};

module.exports = {
    getServicios
};