import { apiFetch } from "./apiFetch";

export async function requestPost (nameServices, formData) {
    try {

        if(!nameServices || !formData) {
            return '';
        }

        const responsePOST = await apiFetch(nameServices, {
            method: 'POST',
            body: formData
        });

        return await responsePOST.text();

    } catch (err) {
        console.log(err);
        // Siempre se devuelve un string para que `.trim()` / `.includes()` no fallen.
        return '';
    }

}

/**
 * Las operaciones del backend responden con el id insertado o el número de filas
 * afectadas (a veces entre comillas por json_encode). Cualquier otra cosa
 * (vacío, "0", "false", "Error: ...") es un fallo.
 */
export const isOkResponse = (response) => {
    const value = parseInt(String(response ?? '').replace(/"/g, '').trim(), 10);
    return Number.isInteger(value) && value > 0;
}

/** Mensaje para un borrado fallido (el backend responde "in use" si hay registros que dependen de él). */
export const deleteErrorMessage = (response) =>
    String(response ?? '').includes('in use')
        ? 'No se puede eliminar porque está en uso (hay clubs, miembros o actividades que lo usan).'
        : 'Ocurrió un error al eliminar.';
