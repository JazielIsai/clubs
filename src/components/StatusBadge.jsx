import React from 'react';

const TONES = {
    programada: 'blue',
    reagendada: 'orange',
    realizada: 'green',
    finalizado: 'green',
    cancelada: 'red',
    activo: 'green',
    inactivo: 'gray',
};

/** Etiqueta de estatus con color del sistema (Programada, Realizada, Cancelada…). */
export const StatusBadge = ({ status }) => {
    if (!status) return null;
    const tone = TONES[String(status).trim().toLowerCase()] ?? 'gray';
    return <span className={`ap-badge ap-badge-${tone}`}>{status}</span>;
};
