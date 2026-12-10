import { urlDB } from "../Shared/baseUrl";

export const UNAUTHORIZED_EVENT = 'clubs:unauthorized';

/**
 * fetch a la API con la cookie de sesión. Si el servidor responde 401 (sesión
 * vencida o inexistente) se avisa a AuthProvider para que cierre la sesión.
 */
export async function apiFetch (serviceName, options = {}) {
    const response = await fetch(urlDB.concat(serviceName), {
        credentials: 'include',
        ...options,
    });

    if (response.status === 401) {
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    return response;
}
