import {useContext, useState} from 'react';
import {AlertError, requestPost} from '../../helpers';
import { useForm } from '../../hooks/useForm';
import { AuthContext } from '../Context';
import ITESI_TECNM from '../../Assets/img/ITESI-TECNM.png';
import LogoITESI from '../../Assets/img/LogoITESI.png';
import {validateEmail} from '../../helpers/Validation';

export const Login = () => {


  const { login } = useContext(AuthContext);

  const {email, password, onInputChange} = useForm({
  email:'',
  password:''
  });

  const [emailError, setemailError] = useState();

  const [loading, setLoading] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      AlertError('Error', 'Ingresa tu correo y contraseña');
      return;
    }

    const formData = new FormData();
    formData.append('email', email.trim());
    formData.append('password', password);

    setLoading(true);

    // POST: la contraseña ya no viaja en la URL (quedaba en historial y logs del servidor).
    requestPost('existing_user', formData)
      .then( resp => {
        let data = null;
        try {
          data = JSON.parse(resp);
        } catch {
          data = null;
        }

        if (!Array.isArray(data) || !data[0]) {
          AlertError('Error', 'Usuario o contraseña incorrectos');
          return;
        }

        if (data[0].rol !== 'Administrador' && data[0].id_club == null) {
          AlertError('Sin club asignado', 'Tu usuario no pertenece a ningún club. Contacta al administrador.');
          return;
        }

        login(data[0]);
      })
      .finally(() => setLoading(false));

  }


  return (
    <div className='ap-auth'>
      <div className='ap-auth-card'>

        <img src={LogoITESI} alt='ITESI' className='ap-auth-logo' />
        <h1 className='ap-auth-title'>Clubs ITESI</h1>
        <p className='ap-auth-subtitle'>Inicia sesión para continuar</p>

        <form onSubmit={onSubmit} noValidate>
          <div className="form-floating mb-3">
            <input
              type="email"
              className="form-control"
              id="email"
              value={email}
              onChange={onInputChange}
              onBlur={()=>setemailError(email ? validateEmail(email) : '')}
              placeholder="nombre@itesi.edu.mx"
              name="email"
              autoComplete="username"
              autoFocus
            />
            <label htmlFor="email">Correo electrónico</label>
            { emailError && <div className="text-danger">{emailError}</div> }
          </div>

          <div className="form-floating mb-4">
            <input
              type="password"
              value={password}
              onChange={onInputChange}
              className="form-control"
              id="password"
              placeholder="Contraseña"
              name="password"
              autoComplete="current-password"
            />
            <label htmlFor="password">Contraseña</label>
          </div>

          <button type="submit" className="btn btn-primary btn-lg w-100" disabled={loading}>
            {loading ? 'Ingresando…' : 'Iniciar sesión'}
          </button>
        </form>

        <div className='ap-auth-footer'>
          <img src={ITESI_TECNM} alt='ITESI · TecNM' />
        </div>

      </div>
    </div>
  )
}
