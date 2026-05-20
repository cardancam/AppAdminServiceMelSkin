const express = require('express');
const cors = require('cors');
require('dotenv').config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Rutas
app.get('/', (req, res) => {
    res.json({ message: 'Servidor funcionando correctamente' });
});

module.exports = app;

const serviciosRoutes = require('./routes/servicios.routes');
app.use('/servicios', serviciosRoutes);