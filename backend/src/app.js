const express = require('express');
const path = require('path');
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

// Servir archivos estáticos del frontend
app.use(express.static(path.join(__dirname, '../../frontend')));

// API - Rutas
const serviciosRoutes = require('./routes/servicios.routes');
app.use('/api/servicios', serviciosRoutes);

const authRoutes = require('./routes/auth.routes');
app.use('/api/auth', authRoutes);

const clientesRoutes = require('./routes/clientes.routes');
app.use('/api/clientes', clientesRoutes);

const citasRoutes = require('./routes/citas.routes');
app.use('/api/citas', citasRoutes);

// Redirigir todas las rutas no-API al frontend
app.use((req, res, next) => {
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, '../../frontend/index.html'));
    } else {
        next();
    }
});

// Middleware de manejo de errores
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

module.exports = app;