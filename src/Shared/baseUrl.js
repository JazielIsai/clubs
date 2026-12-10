/**
 * Dirección del backend.
 *
 * Por defecto apunta a producción. Para trabajar en local crea un archivo `.env.local`
 * (no se sube a git) en la raíz del proyecto con:
 *
 *   REACT_APP_API_URL=http://localhost/clubs/Services/
 *
 * y vuelve a ejecutar `npm start`. La dirección debe terminar en "/".
 */
const DEFAULT_API_URL = 'https://clubs.isai-dev.com/Services/';

const configured = (process.env.REACT_APP_API_URL || DEFAULT_API_URL).trim();

export const urlDBLogin = configured.endsWith('/') ? configured : `${configured}/`;
export const urlDB = `${urlDBLogin}services.php?servicesName=`;
