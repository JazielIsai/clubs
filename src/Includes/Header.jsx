import React, { useContext } from 'react'
import { AuthContext } from '../Auth';
import { AppHeader } from './AppHeader';

/** Barra superior del administrador. */
export const Header = () => {

  const { user } = useContext(AuthContext);

  return (
    <AppHeader
      brandTo="/admin/dashboard"
      brandLabel="Clubs ITESI"
      profilePath={`/admin/updateUser/${user?.user_id}`}
      links={[
        { to: '/admin/dashboard', label: 'Inicio' },
        { to: '/admin/viewClubs', label: 'Clubs' },
        { to: '/admin/viewUsers', label: 'Usuarios' },
        { to: '/admin/adminGeneral', label: 'Administración' },
        { to: '/admin/reports', label: 'Reportes' },
      ]}
    />
  )
}
