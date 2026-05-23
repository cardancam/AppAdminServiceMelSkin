const db = require('../config/db');

const seedMaquillajeHalloween = async () => {
    if (!process.env.DATABASE_URL) {
        console.log('DATABASE_URL no configurada, seed de servicios omitida');
        return;
    }

    const nombre = 'Maquillaje Halloween';
    const descripcion = 'Maquillaje creativo para Halloween — FX y looks temáticos';
    const precio = 100000;
    const duracion_minutos = 90;
    const categoria = 'Maquillaje';
    const imagen_url = './Imagenes/maquillaje-halloween.jpg';

    const { rows } = await db.query(
        'SELECT id FROM servicios WHERE LOWER(nombre) = LOWER($1) LIMIT 1',
        [nombre]
    );

    if (rows.length) {
        console.log('Servicio Maquillaje Halloween ya existe en la base de datos.');
        return;
    }

    await db.query(
        'INSERT INTO servicios (nombre, descripcion, precio, duracion_minutos, categoria, imagen_url) VALUES ($1, $2, $3, $4, $5, $6)',
        [nombre, descripcion, precio, duracion_minutos, categoria, imagen_url]
    );

    console.log('Servicio Maquillaje Halloween creado en la base de datos.');
};

module.exports = seedMaquillajeHalloween;
