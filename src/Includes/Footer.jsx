import React from 'react';

export const Footer = () => {
  return (
    <footer className="ap-footer">
      <div className="ap-footer-inner">
        <span>© {new Date().getFullYear()} Clubs ITESI · Instituto Tecnológico Superior de Irapuato</span>
        <span>Sistema de administración de clubs</span>
      </div>
    </footer>
  )
}
