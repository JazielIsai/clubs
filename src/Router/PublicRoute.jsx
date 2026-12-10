import { useContext } from "react"
import { Navigate } from "react-router-dom"
import { AuthContext } from "../Auth"
import { getHomePath } from "./homePath"

export const PublicRoutes = ({children}) => {

    const {logged, user} = useContext(AuthContext);

    const home = getHomePath(user);

    // Un usuario sin club y que no es administrador no tiene a dónde ir: se queda en el login.
    return ( !logged || home === '/auth' )
        ? children
        : <Navigate to={home} replace />
}
