const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} body=${JSON.stringify(req.body)}`);
    next();
});

// Rutas públicas
app.get('/', (req, res) => {
    res.json({ message: 'API MelSkin - Funcionando correctamente' });
});

const serviciosRoutes = require('./routes/servicios.routes');
app.use('/api/servicios', serviciosRoutes);

const authRoutes = require('./routes/auth.routes');
app.use('/api/auth', authRoutes);

const clientesRoutes = require('./routes/clientes.routes');
app.use('/api/clientes', clientesRoutes);

const citasRoutes = require('./routes/citas.routes');
app.use('/api/citas', citasRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// Middleware de manejo de errores
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

module.exports = app;