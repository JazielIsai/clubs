import { useEffect, useState } from 'react';
import { buildFileUrl, parseFirstRow, requestGet } from '../helpers';

/**
 * URL de la foto de perfil del usuario, o `fallback` si no tiene foto.
 * Cambiar `version` vuelve a consultarla (ej. después de subir una nueva).
 */
export const useProfilePhoto = (userId, fallback, version = 0) => {

    const [img, setImg] = useState(fallback);

    useEffect(() => {
        if (!userId) return;

        let ignore = false;

        requestGet(`get_photo_by_user&user_id=${userId}`)
            .then((resp) => {
                if (!ignore) {
                    setImg(buildFileUrl(parseFirstRow(resp)?.ruta, fallback));
                }
            });

        return () => { ignore = true; };
    }, [userId, fallback, version]);

    return img;
}
