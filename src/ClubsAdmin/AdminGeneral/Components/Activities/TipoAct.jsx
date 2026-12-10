import React from 'react';
import { CatalogManager } from '../../../../components/CatalogManager';

export const TipoAct = () => (
    <CatalogManager
        title='Tipos de actividad'
        singular='tipo de actividad'
        field='nombre'
        api={{
            list: 'get_all_type_activity',
            add: (name) => ({ service: 'add_type_activity', data: { name_type_activity: name } }),
            update: (id, name) => ({ service: 'update_type_activity', data: { activity_info: JSON.stringify({ id, nombre: name }) } }),
            remove: (id) => ({ service: 'delete_type_activity', data: { id_type_activity: id } }),
        }}
    />
);
