import React from 'react'
import { useParams } from 'react-router-dom'
import { BsCalendarCheck, BsMegaphone, BsPeople } from 'react-icons/bs';
import { CardNumeric } from '../../components/CardNumeric';
import { NavigationByClub } from './NavigationByClub';
import {useDataCollectionRequest} from "../../hooks/useDataCollectionRequest";

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(String(value).replace(' ', 'T'));
  return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
}

export const DashboardByClub = () => {

  const { id } = useParams();

  const { dataCollectionRequest : club } = useDataCollectionRequest(`get_club_by_id&club_id=${id}`, 'row');
  const { dataCollectionRequest : members } = useDataCollectionRequest(`get_existing_members_by_club&club_id=${id}`, 'row');
  const { dataCollectionRequest : activities } = useDataCollectionRequest(`get_count_activities_by_club&club_id=${id}`, 'row');
  const { dataCollectionRequest: events } = useDataCollectionRequest('get_count_activities_public', 'row');

  return (
    <div className='container'>

      <div className='ap-page-header'>
        <div>
          <div className='ap-eyebrow'>Club</div>
          <h1>{club?.name ?? ' '}</h1>
        </div>
      </div>

      <div className='row g-4'>

        <div className='col-lg-3 col-md-4'>
          <NavigationByClub />
        </div>

        <div className='col-lg-9 col-md-8'>

          <div className='ap-stats mb-4'>
            <CardNumeric numeric={activities?.count_activities_by_club} description='Actividades' icon={<BsCalendarCheck />} />
            <CardNumeric numeric={members?.member_by_club} description='Miembros' icon={<BsPeople />} tone='green' />
            <CardNumeric numeric={events?.count_activities_public} description='Eventos públicos (todos los clubs)' icon={<BsMegaphone />} tone='orange' />
          </div>

          <section className='ap-surface'>
            <h2 className='h5 mb-2'>Información del club</h2>
            {
              club?.objetivo && <p className='text-muted mb-3'>{club.objetivo}</p>
            }
            <dl className='ap-props'>
              <div><dt>Categoría</dt><dd>{club?.categoria_club ?? '—'}</dd></div>
              <div><dt>Especialidad</dt><dd>{club?.especialidad_club ?? '—'}</dd></div>
              <div><dt>Plantel</dt><dd>{club?.plantel ?? '—'}</dd></div>
              <div><dt>Fecha de creación</dt><dd>{formatDate(club?.fecha_creacion)}</dd></div>
              <div><dt>Estatus</dt><dd className='text-capitalize'>{club?.estatus ?? '—'}</dd></div>
            </dl>
          </section>

        </div>
      </div>

    </div>
  )
}
