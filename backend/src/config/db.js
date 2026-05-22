const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

pool.on('connect', () => {
    console.log('NeonDB conectado');
});

pool.on('error', (err) => {
    console.error('Error de conexión NeonDB:', err);
});

module.exports = pool;
