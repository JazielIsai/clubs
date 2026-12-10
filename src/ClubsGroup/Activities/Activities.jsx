import React, {useContext} from 'react';
import {AuthContext} from "../../Auth";
import { useNavigate, useParams } from 'react-router-dom';
import { ViewActivities } from './ViewActivities'

export const Activities = () => {

  const navigate = useNavigate();
  const { club_id } = useParams();
  const { user } = useContext(AuthContext);

  const handleGoAddActivity = () => {
      if (user?.id_club == null) {
          navigate('/admin/activities/add/'+club_id);
      } else {
          navigate(`/club/activities/add/${club_id}`);
      }
  }

  return (
    <div className='container'>
        <div className='ap-page-header'>
            <div>
                <div className='ap-eyebrow'>Club</div>
                <h1>Actividades</h1>
            </div>
            <button onClick={handleGoAddActivity} className='btn btn-primary'>Nueva actividad</button>
        </div>
        <div className=''>
            <ViewActivities />
        </div>
    </div>
  )
}
