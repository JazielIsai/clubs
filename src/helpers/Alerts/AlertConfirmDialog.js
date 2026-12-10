import Swal from 'sweetalert2';

/**
 * Pide confirmación y devuelve true/false. Ya no muestra un mensaje de "éxito" al
 * confirmar: antes aparecía antes de que la acción se hiciera (y aunque fallara).
 * Los parámetros 3 y 4 se conservan por compatibilidad con las llamadas existentes.
 */
export async function confirmDialog (title, text) {
    const result = await Swal.fire({
        title: title,
        text: text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    });
    return result.isConfirmed;
}
