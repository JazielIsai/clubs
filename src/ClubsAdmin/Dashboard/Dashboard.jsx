import React, { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom';
import { CardNumeric } from '../../components/CardNumeric'
import {HiOutlineUserGroup} from 'react-icons/hi';
import {BsPerson, BsCalendarEvent} from 'react-icons/bs';
import { useFetch_RequestGet } from '../../hooks/useFetchGet';
import { parseFirstRow } from '../../helpers';

export const Dashboard = () => {

  const { data : countClubs } = useFetch_RequestGet('get_count_clubs');
  const { data : countMembers } = useFetch_RequestGet('get_existing_members');
  const { data : countPublic } = useFetch_RequestGet('get_count_activities_public');

  const [ getCountClubs, setCountClubs ] = useState(null);
  const [ getCountMembers, setCountMembers ] = useState(null);
  const [ getCountPublic, setCountPublic ] = useState(null);

  useEffect ( () => {
    setCountClubs(parseFirstRow(countClubs));
    setCountMembers(parseFirstRow(countMembers));
    setCountPublic(parseFirstRow(countPublic));
  }, [countClubs, countMembers, countPublic] )

  return (
    <div className='container'>

      <div className='ap-page-header'>
        <div>
          <div className='ap-eyebrow'>Administración</div>
          <h1>Inicio</h1>
        </div>
      </div>

      <div className='ap-stats'>
        <CardNumeric numeric={getCountClubs?.count_club} description='Clubs' icon={<HiOutlineUserGroup />} />
        <CardNumeric numeric={getCountMembers?.TotalMiembros} description='Miembros en total' icon={<BsPerson />} tone='green' />
        <CardNumeric numeric={getCountPublic?.count_activities_public} description='Actividades públicas' icon={<BsCalendarEvent />} tone='orange' />
      </div>

      <div className='row g-3 ap-gap-section'>
        {
          [
            { to: '/admin/viewClubs', title: 'Clubs', text: 'Consulta los clubs, sus actividades, miembros y evidencias.' },
            { to: '/admin/viewUsers', title: 'Usuarios', text: 'Crea cuentas y asigna roles y clubs.' },
            { to: '/admin/reports', title: 'Reportes', text: 'Revisa el avance de cada club.' },
            { to: '/admin/adminGeneral', title: 'Catálogos', text: 'Planteles, categorías, especialidades, habilidades e idiomas.' },
          ].map( (item) => (
            <div className='col-md-6' key={item.to}>
              <NavLink to={item.to} className='ap-surface d-block h-100 text-decoration-none text-reset'>
                <h2 className='h5 mb-1'>{item.title} <span className='text-primary'>›</span></h2>
                <p className='text-muted mb-0'>{item.text}</p>
              </NavLink>
            </div>
          ))
        }
      </div>

    </div>
  )
}
