import React from 'react';
import { CatalogManager } from '../../../../components/CatalogManager';

export const CategoryClub = () => (
    <CatalogManager
        title='Categorías del club'
        singular='categoría'
        field='nombre'
        api={{
            list: 'get_all_category_to_club',
            add: (name) => ({ service: 'add_category_to_club', data: { name_category: name } }),
            update: (id, name) => ({ service: 'update_category_to_club', data: { id_category: id, name_category: name } }),
            remove: (id) => ({ service: 'delete_category_to_club', data: { id_category: id } }),
        }}
    />
);
