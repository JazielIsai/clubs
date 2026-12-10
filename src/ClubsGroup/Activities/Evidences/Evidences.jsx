import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useFetch_RequestGet } from '../../../hooks/useFetchGet';
import { AddEvidences } from './AddEvidences';
import { TableEvidences } from './TableEvidences';
import { StatusBadge } from '../../../components/StatusBadge';

const formatDate = (value) => {
  const date = new Date(String(value).replace(' ', 'T'));
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('es-MX', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// Campos que se muestran y su etiqueta. Antes se listaban las llaves crudas del JSON
// ("Id Idioma", "Calificacion Valor") y la fecha sin formato.
const DETAILS = [
  [ 'fecha', 'Fecha', formatDate ],
  [ 'estatus', 'Estatus', (value) => <StatusBadge status={value} /> ],
  [ 'tipo_actividad', 'Tipo de actividad' ],
  [ 'modalidad', 'Modalidad' ],
  [ 'dominio', 'Dominio' ],
  [ 'responsable', 'Responsable' ],
  [ 'habilidad', 'Habilidad que desarrolla' ],
  [ 'idioma', 'Idioma' ],
  [ 'tipo_evidencia', 'Tipo de evidencia' ],
  [ 'calificacion_valor', 'Valor de la calificación' ],
  [ 'objetivo_desarrollo_s', 'Objetivo de desarrollo sostenible' ],
  [ 'atributo_egreso', 'Atributo de egreso' ],
  [ 'modelo', 'Modelo' ],
  [ 'observaciones', 'Observaciones' ],
];

export const Evidences = () => {

  const { club_id, id_activitie, nameActivitie } = useParams();

  const [ refreshKey, setRefreshKey ] = useState(0);
  
  const { data: activitiesById } = useFetch_RequestGet(`get_activities_by_id&activities_id=${id_activitie}`);

  const [ getDataActivities, setDataActivities ] = useState();
  
  const [buttonAddEvidences, setButtonAddEvidences]=useState(false);

  useEffect( () => {
    try {

      setDataActivities(JSON.parse(activitiesById)[0]);

    } catch (err) {
      console.log(err);
    }
  }, [activitiesById] )

  const handleAddEvidences = () => {
    setButtonAddEvidences( prev => !prev );
  }

  return (
    <div className='container'>
        
        <div className='d-flex flex-column'>
          <div className='ap-page-header'>
            <div>
              <div className='ap-eyebrow'>Evidencias de la actividad</div>
              <h1>{nameActivitie}</h1>
            </div>
          </div>

          <section className='ap-surface mb-4'>
            <h2 className='h5 mb-2'>Detalles de la actividad</h2>
            <dl className='ap-props'>
              {
                DETAILS.map( ([ field, label, format ]) => {
                  const value = getDataActivities?.[field];
                  if (value === null || value === undefined || value === '') return null;
                  return (
                    <div key={field}>
                      <dt>{label}</dt>
                      <dd>{format ? format(value) : value}</dd>
                    </div>
                  )
                })
              }
            </dl>
          </section>

          <div>
           <button className={`btn ${buttonAddEvidences ? 'btn-secondary' : 'btn-primary'}`}
           onClick={handleAddEvidences}>
                {buttonAddEvidences ? 'Cancelar' :'Agregar evidencias'}
           </button>
          </div>
          
          {
            buttonAddEvidences && (
               <div>
                  <h2 className='h5 mt-4 mb-3'>Subir evidencia</h2>

                  <div className='row justify-content-center'>
                    <div className='col-12'>
                      <AddEvidences onAdded={() => setRefreshKey( k => k + 1 )} />
                    </div>
                  </div>
                </div>
              )
          }

          <div className='mt-4'>
            <TableEvidences id_activity={id_activitie} club_id={club_id} refreshKey={refreshKey} />
          </div>
          
        </div>
    </div>
  )
}
