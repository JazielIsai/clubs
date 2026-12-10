import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { useForm } from '../../hooks/useForm';
import { useDataCollectionRequest } from '../../hooks/useDataCollectionRequest';
import { AlertError, AlertSuccess, requestPost, isOkResponse } from '../../helpers';
import { validateEmail } from '../../helpers/Validation';

const initialForm = {
  nombre: '',
  correo: '',
  contraseña: '',
  confirm_contraseña: '',
  id_rol: '',
  id_club: '',
};

// Mensajes del backend (add_user) traducidos para el usuario.
const backendErrors = {
  'User already exists': 'Ya existe un usuario con ese correo',
  'Password must have at least 6 characters': 'La contraseña debe tener al menos 6 caracteres',
  'Password did not match': 'Las contraseñas no coinciden',
};

export const RegisterUser = () => {

  const navigate = useNavigate();

  const { dataForm, onInputChange, onResetForm } = useForm(initialForm);
  const [sending, setSending] = useState(false);

  const { dataCollectionRequest: roles } = useDataCollectionRequest('get_all_roles', 'all');
  const { dataCollectionRequest: clubs } = useDataCollectionRequest('get_all_clubs', 'all');

  const handleSubmit = (e) => {
    e.preventDefault();

    const { nombre, correo, contraseña, confirm_contraseña, id_rol, id_club } = dataForm;

    if (!nombre.trim() || !correo.trim() || !contraseña || !id_rol) {
      AlertError('Faltan datos', 'Nombre, correo, contraseña y rol son obligatorios');
      return;
    }

    const emailError = validateEmail(correo);
    if (emailError) {
      AlertError('Correo inválido', emailError);
      return;
    }

    if (contraseña.length < 6) {
      AlertError('Contraseña', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (contraseña !== confirm_contraseña) {
      AlertError('Contraseña', 'Las contraseñas no coinciden');
      return;
    }

    const body = {
      nombre: nombre.trim(),
      correo: correo.trim(),
      contraseña,
      confirm_contraseña,
      id_rol: parseInt(id_rol),
      id_club: id_club === '' ? null : parseInt(id_club),
    };

    const formData = new FormData();
    formData.append('user_info', JSON.stringify(body));

    setSending(true);

    requestPost('add_user', formData)
      .then( (response) => {
        if (isOkResponse(response)) {
          AlertSuccess('Usuario creado', `El usuario ${body.nombre} se registró correctamente`);
          onResetForm();
          navigate('/admin/viewUsers');
          return;
        }

        const key = Object.keys(backendErrors).find( k => response.includes(k) );
        AlertError('Error', key ? backendErrors[key] : 'No se pudo registrar el usuario');
      })
      .finally( () => setSending(false) );
  }

  return (
    <section className='container'>

      <div className='ap-eyebrow'>Usuarios</div>
      <h1 className='mb-4'>Crear usuario</h1>

      <form onSubmit={handleSubmit}>

        <div className="form-group mt-3">
          <label htmlFor="nombre"> Nombre del Usuario: </label>
          <input type="text" className="form-control" id="nombre" placeholder="Ej: Juan Pérez" name="nombre" value={dataForm.nombre} onChange={onInputChange} />
        </div>

        <div className="form-group mt-3">
          <label htmlFor="correo"> Email del Usuario: </label>
          <input type="email" className="form-control" id="correo" placeholder="Ej: juan@itesi.edu.mx" name="correo" value={dataForm.correo} onChange={onInputChange} />
        </div>

        <div className="form-group mt-3">
          <label htmlFor="contraseña"> Contraseña del Usuario: </label>
          <input type="password" autoComplete="new-password" className="form-control" id="contraseña" placeholder="Mínimo 6 caracteres" name="contraseña" value={dataForm.contraseña} onChange={onInputChange} />
        </div>

        <div className="form-group mt-3">
          <label htmlFor="confirm_contraseña"> Confirmar Contraseña del Usuario: </label>
          <input type="password" autoComplete="new-password" className="form-control" id="confirm_contraseña" name="confirm_contraseña" value={dataForm.confirm_contraseña} onChange={onInputChange} />
        </div>

        <div className="form-group mt-3">
          <label htmlFor="id_rol"> Rol del Usuario: </label>
          <select className="form-control" id="id_rol" name="id_rol" value={dataForm.id_rol} onChange={onInputChange}>
            <option value="" disabled> Selecciona un rol </option>
            {
              roles?.map( (rol) => (
                <option key={rol.id} value={rol.id}> {rol.nombre} </option>
              ))
            }
          </select>
        </div>

        <div className="form-group mt-3">
          <label htmlFor="id_club"> Club del Usuario: </label>
          <select className="form-control" id="id_club" name="id_club" value={dataForm.id_club} onChange={onInputChange}>
            <option value=""> No pertenece a ningún club </option>
            {
              clubs?.map( (club) => (
                <option key={club.id} value={club.id}> {club.name} </option>
              ))
            }
          </select>
        </div>

        <div className="mt-3 d-flex justify-content-end">
          <input type="submit" className="btn btn-success" value={sending ? 'Guardando…' : 'Guardar usuario'} disabled={sending} />
        </div>

      </form>

    </section>
  )
}
