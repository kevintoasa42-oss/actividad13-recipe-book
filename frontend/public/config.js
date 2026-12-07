// Placeholder sobrescrito en runtime por el contenedor (ver Dockerfile CMD).
// En desarrollo (npm run dev) no existe, por eso App.jsx usa el fallback de VITE_BACKEND_URL.
window.__BACKEND_URL__ = "";
