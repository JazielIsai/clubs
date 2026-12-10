import React, { useContext } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { AuthContext } from '../Auth';
import logo_itesi from '../Assets/img/LogoITESI.png'
import { useProfilePhoto } from './useProfilePhoto';

/**
 * Barra superior translúcida (estilo macOS/iOS) compartida por el administrador
 * y los usuarios de club. `links`: [{ to, label, end }].
 */
export const AppHeader = ({ brandTo, brandLabel, links, profilePath }) => {

  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const img = useProfilePhoto(user?.user_id, logo_itesi);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  }

  return (
    <header className="ap-header">
      <div className="ap-header-inner">

        <NavLink to={brandTo} className="ap-brand">
          <img src={logo_itesi} alt="ITESI" />
          <span>{brandLabel}</span>
        </NavLink>

        <nav aria-label="Navegación principal">
          <ul className="ap-nav">
            {
              links.map( (link) => (
                <li key={link.to}>
                  <NavLink to={link.to} end={link.end}>{link.label}</NavLink>
                </li>
              ))
            }
          </ul>
        </nav>

        <div className="ap-user dropdown">
          <button className="ap-user-button" type="button" data-bs-toggle="dropdown" aria-expanded="false">
            <span className="ap-user-meta">
              { user?.name }
              <small>{ user?.club ?? user?.rol_user }</small>
            </span>
            <img src={img} alt="" className="ap-avatar" />
          </button>
          <ul className="dropdown-menu dropdown-menu-end">
            <li><NavLink className="dropdown-item" to={profilePath}>Mi perfil</NavLink></li>
            <li><hr className="dropdown-divider" /></li>
            <li><button className="dropdown-item" onClick={handleLogout}>Cerrar sesión</button></li>
          </ul>
        </div>

      </div>
    </header>
  )
}
