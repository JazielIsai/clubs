import React from 'react';
import { CatalogManager } from '../../../../components/CatalogManager';

export const Plantel = () => (
    <CatalogManager
        title='Planteles'
        singular='plantel'
        field='nombre'
        api={{
            list: 'get_all_campuses',
            add: (name) => ({ service: 'add_campuses', data: { name_campus: name } }),
            update: (id, name) => ({ service: 'update_campuses', data: { id_campus: id, name_campus: name } }),
            remove: (id) => ({ service: 'delete_campuses', data: { id_campus: id } }),
        }}
    />
);
