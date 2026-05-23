// Si la app se sirve desde el backend (http://localhost:3000), usar rutas relativas.
// Si la app se abre desde Live Server u otro servidor local distinto, conectar con el backend en localhost:3000.
const isLocalFrontend = window.location.hostname === '127.0.0.1'
	|| window.location.hostname === 'localhost'
	|| window.location.protocol === 'file:';
const API_URL = isLocalFrontend && window.location.port !== '3000'
	? 'http://localhost:3000'
	: '';