import React, { useContext } from 'react'
import { AuthContext } from '../Auth';
import { AppHeader } from './AppHeader';

/** Barra superior de un usuario de club. */
export const HeaderUser = () => {

  const { user } = useContext(AuthContext);

  const id = user?.id_club;
  const name = encodeURIComponent(user?.club ?? '');

  return (
    <AppHeader
      brandTo={`/club/dashboard/${id}/${name}`}
      brandLabel={user?.club ?? 'Mi club'}
      profilePath={`/club/updateUser/${user?.user_id}`}
      links={[
        { to: `/club/dashboard/${id}/${name}`, label: 'Inicio' },
        { to: `/club/activities/${id}/${name}`, label: 'Actividades' },
        { to: `/club/evidences/${id}`, label: 'Evidencias' },
        { to: `/club/members/${id}`, label: 'Miembros' },
        { to: `/club/reports_by_club/${id}`, label: 'Reportes' },
        { to: `/club/updateClub/${id}`, label: 'Editar club' },
      ]}
    />
  )
}
