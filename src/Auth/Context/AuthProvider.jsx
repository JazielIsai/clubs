import { useCallback, useEffect, useReducer } from "react";
import { UNAUTHORIZED_EVENT } from "../../helpers/apiFetch";
import { requestGet } from "../../helpers/requestGet";
import { types } from "../Types";
import { AuthContext } from "./AuthContext";
import { authReducer } from "./authReducer";

const initialState = {
    logged: false,
}

// Convierte la fila de usuario del backend al formato que guarda el frontend.
const toSessionUser = (dataUser) => ({
    user_id: dataUser.id,
    name: dataUser.nombre,
    email: dataUser.correo,
    rol_user: dataUser.rol,
    id_club: dataUser.id_club,
    club: dataUser.club,
});

const init = () => {
    let user = null;
    try {
        user = JSON.parse(localStorage.getItem('user_clubs_system'));
    } catch {
        localStorage.removeItem('user_clubs_system');
    }

    return {
        logged: !!user,
        user: user
    }
}

export const AuthProvider = ({children}) => {

    const [authState, dispatch] = useReducer(authReducer, initialState, init);

    const login = (dataUser) => {
        const user = toSessionUser(dataUser);

        localStorage.setItem('user_clubs_system', JSON.stringify(user));

        dispatch({
            type: types.login,
            payload: user
        })
    }
    
    // Actualiza los datos de la sesión (ej. después de editar el perfil propio).
    // Antes se guardaba en otra llave ('user') y el cambio nunca se veía.
    const editInfoUser = (dataUser) => {

        const user = {
            ...authState.user,
            name: dataUser.nombre ?? authState.user?.name,
            email: dataUser.correo ?? authState.user?.email,
            id_club: dataUser.id_club !== undefined ? dataUser.id_club : authState.user?.id_club,
            club: dataUser.club ?? authState.user?.club,
        }

        localStorage.setItem('user_clubs_system', JSON.stringify(user));

        dispatch({
            type: types.login,
            payload: user
        })
    }

    // Limpia la sesión local (sin llamar al servidor).
    const clearSession = useCallback(() => {
        localStorage.removeItem('user_clubs_system');

        dispatch({
            type: types.logout,
        })
    }, []);

    const logout = () => {
        requestGet('logout'); // destruye la sesión en el servidor
        clearSession();
    }

    // Si cualquier petición recibe 401 (sesión vencida), se regresa al login.
    useEffect(() => {
        window.addEventListener(UNAUTHORIZED_EVENT, clearSession);
        return () => window.removeEventListener(UNAUTHORIZED_EVENT, clearSession);
    }, [clearSession]);

    // Al abrir la app se confirma la sesión con el servidor y se actualizan rol/club
    // por si cambiaron. Sesiones guardadas antes de esta versión no tienen cookie y
    // el servidor responde 401, lo que manda al login.
    useEffect(() => {
        if (!authState.logged) return;

        requestGet('check_session').then( (resp) => {
            try {
                const data = JSON.parse(resp);
                if (Array.isArray(data) && data[0]) {
                    const user = toSessionUser(data[0]);
                    localStorage.setItem('user_clubs_system', JSON.stringify(user));
                    dispatch({ type: types.login, payload: user });
                } else {
                    clearSession();
                }
            } catch {
                // respuesta no válida (ej. servidor caído): se conserva la sesión local
            }
        });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <AuthContext.Provider 
            value={{
                ...authState,
                login,
                editInfoUser,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    )

}