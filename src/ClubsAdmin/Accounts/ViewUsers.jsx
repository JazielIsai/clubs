import React from 'react'
import { useNavigate } from 'react-router-dom'
import { TableUsers } from './components/TableUsers'

export const ViewUsers = () => {
  
  const navigate = useNavigate();
  
  const goUser = () => {
    navigate('/admin/registerUsers');
  }


  return (
      <div className='container'>
          <div className='ap-page-header'>
            <div>
              <div className='ap-eyebrow'>Administración</div>
              <h1>Usuarios</h1>
            </div>
            <button type='button' className='btn btn-primary' onClick={goUser}>Crear usuario</button>
          </div>
          <div>
            
            <TableUsers />

          </div>
      </div>
  )
}
