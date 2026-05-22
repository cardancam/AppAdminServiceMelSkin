<<<<<<< Updated upstream
const API_URL = "http://localhost:3000/api";
=======
// Si estás usando Live Server en 127.0.0.1:5500 o localhost:5500, apuntar las peticiones al backend en localhost:3000.
// Si la app se sirve desde el backend (http://localhost:3000), usar rutas relativas.
const API_URL = ((window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') && window.location.port === '5500')
	? 'http://localhost:3000'
	: '';
>>>>>>> Stashed changes
