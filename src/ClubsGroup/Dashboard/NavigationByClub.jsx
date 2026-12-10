import React, {useContext} from 'react'
import { NavLink, useParams } from 'react-router-dom'
import { BsBarChart, BsCalendarCheck, BsFolder2Open, BsMegaphone, BsPencilSquare, BsPeople } from 'react-icons/bs';
import {AuthContext} from "../../Auth";

export const NavigationByClub = () => {

    const { user } = useContext(AuthContext);
    const { id: id_club, club_name } = useParams();

    const base = user?.id_club != null ? '/club' : '/admin';
    const name = encodeURIComponent(club_name ?? '');

    const items = [
        { to: `${base}/activities/${id_club}/${name}`, label: 'Actividades', icon: <BsCalendarCheck /> },
        { to: `${base}/evidences/${id_club}`, label: 'Evidencias', icon: <BsFolder2Open /> },
        { to: `${base}/members/${id_club}`, label: 'Miembros', icon: <BsPeople /> },
        { to: `${base}/events_public`, label: 'Eventos públicos', icon: <BsMegaphone /> },
        { to: `${base}/reports_by_club/${id_club}`, label: 'Reportes', icon: <BsBarChart /> },
        { to: `${base}/updateClub/${id_club}`, label: 'Editar club', icon: <BsPencilSquare /> },
    ];

    return (
        <nav className="ap-sidebar" aria-label="Secciones del club">
            <ul className="nav flex-column gap-1">
                {
                    items.map( (item) => (
                        <li className="nav-item" key={item.to}>
                            <NavLink className="nav-link" to={item.to}>
                                {item.icon} {item.label}
                            </NavLink>
                        </li>
                    ))
                }
            </ul>
        </nav>
    )
}
