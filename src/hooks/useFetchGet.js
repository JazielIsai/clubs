import { useState, useEffect } from 'react';
import { apiFetch } from '../helpers/apiFetch';

export const useFetch_RequestGet = ( nameServices ) =>{

    const [ stateData, setStateData ] = useState( {
        data: null,
        loading: true,
        error: null
    });

    useEffect( () => {
        // Evita actualizar el estado si el componente se desmontó o cambió la URL
        // antes de que llegara la respuesta.
        let ignore = false;

        // Sin servicio (ej. falta un parámetro) no se hace la petición.
        if (!nameServices) {
            setStateData({ data: null, loading: false, error: null });
            return;
        }

        setStateData({
            data: null,
            loading: true,
            error: null
        });

        apiFetch( nameServices )
            .then( resp => resp.text() )
            .then( data => {
                if (!ignore) {
                    setStateData({ loading: false, error: null, data });
                }
            })
            .catch( err => {
                console.log("The error is: ", err);
                if (!ignore) {
                    setStateData({ loading: false, error: err, data: null });
                }
            });

        return () => { ignore = true; };

    }, [nameServices] )

    return stateData;

}
