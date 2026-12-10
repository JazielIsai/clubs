import React, { useContext } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthContext, AuthRoutes } from '../Auth'
import { RoutesClubs } from '../ClubsAdmin/Routes/RoutesClubs'
import { RoutesClubGroup } from '../ClubsGroup/Routes/RoutesClubGroup'
import { PrivateRoutes } from './PrivateRoute'
import { PublicRoutes } from './PublicRoute'
import { getHomePath, isAdminUser, isClubUser } from './homePath'

export const Router = () => {

    const { user, logged } = useContext( AuthContext );

    // Antes había dos rutas "/*" que redirigían entre /club y /admin: sin sesión, o con
    // un usuario sin club que no era administrador, la app entraba en un ciclo de redirecciones.
    const home = logged ? getHomePath(user) : '/auth';

    return (
        <div className='d-flex flex-column w-100 mw-100' style={{"minHeight": "calc(100% - 60px)"}}>
            <div className='d-flex w-100 h-100 mw-100 mh-100'>
                <Routes>

                    <Route
                        path='auth/*'
                        element={
                            <PublicRoutes>
                                <AuthRoutes />
                            </PublicRoutes>
                        }
                    />

                    {
                        isAdminUser(user) && (
                            <Route
                                path='admin/*'
                                element={
                                    <PrivateRoutes>
                                        <RoutesClubs />
                                    </PrivateRoutes>
                                }
                            />
                        )
                    }

                    {
                        isClubUser(user) && (
                            <Route
                                path='club/*'
                                element={
                                    <PrivateRoutes>
                                        <RoutesClubGroup />
                                    </PrivateRoutes>
                                }
                            />
                        )
                    }

                    <Route path="*" element={<Navigate to={home} replace />} />

                </Routes>
            </div>
        </div>
    )
}
