import React from 'react'

/** Indicador numérico: ícono en recuadro de color, valor grande y etiqueta. */
export const CardNumeric = ({ numeric, description, icon, tone = 'blue', styles = {} }) => {
  return (
    <div className={`ap-stat tone-${tone}`} style={styles}>
      { icon && <div className="ap-stat-icon" aria-hidden="true">{icon}</div> }
      <div>
        <div className="ap-stat-value">{numeric ?? '—'}</div>
        <div className="ap-stat-label">{description}</div>
      </div>
    </div>
  )
}
