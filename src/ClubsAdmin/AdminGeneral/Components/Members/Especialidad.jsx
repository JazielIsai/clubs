import React from 'react';
import { CatalogManager } from '../../../../components/CatalogManager';

export const Especialidad = () => (
    <CatalogManager
        title='Especialidades / carreras'
        singular='especialidad'
        field='nombre'
        api={{
            list: 'get_all_specialties',
            add: (name) => ({ service: 'add_new_specialty', data: { especialidad_info: JSON.stringify({ nombre: name }) } }),
            update: (id, name) => ({ service: 'update_specialty', data: { specialty_info: JSON.stringify({ id, nombre: name }) } }),
            remove: (id) => ({ service: 'delete_specialty', data: { id_specialty: id } }),
        }}
    />
);
