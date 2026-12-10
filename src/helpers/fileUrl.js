import { urlDBLogin } from "../Shared/baseUrl";

/**
 * Convierte una ruta guardada por el backend (ej. "./users_files/1_Ana/photo/x.jpg")
 * en una URL pública. Devuelve `fallback` si no hay ruta.
 */
export const buildFileUrl = (ruta, fallback = null) => {
    if (!ruta || typeof ruta !== 'string') return fallback;
    return urlDBLogin.concat(ruta.replace(/^\.\//, ''));
};

/** Devuelve la primera fila de una respuesta JSON del backend, o null. */
export const parseFirstRow = (text) => {
    try {
        const data = JSON.parse(text);
        return Array.isArray(data) ? data[0] ?? null : null;
    } catch {
        return null;
    }
};
