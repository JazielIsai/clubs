import React from 'react';
import { CatalogManager } from '../../../../components/CatalogManager';

export const EspecialidadClub = () => (
    <CatalogManager
        title='Especialidades del club'
        singular='especialidad'
        field='nombre'
        api={{
            list: 'get_all_clubs_speciality',
            add: (name) => ({ service: 'add_clubs_speciality', data: { name_speciality: name } }),
            update: (id, name) => ({ service: 'update_clubs_speciality', data: { id_speciality: id, name_speciality: name } }),
            remove: (id) => ({ service: 'delete_clubs_speciality', data: { id_speciality: id } }),
        }}
    />
);
