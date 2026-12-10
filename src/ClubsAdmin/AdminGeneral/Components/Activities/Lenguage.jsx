import React from 'react';
import { CatalogManager } from '../../../../components/CatalogManager';

export const Lenguage = () => (
    <CatalogManager
        title='Idiomas'
        singular='idioma'
        field='idioma'
        api={{
            list: 'get_all_idioms',
            add: (name) => ({ service: 'insert_a_new_language', data: { language_name: name } }),
            update: (id, name) => ({ service: 'update_language', data: { language_info: JSON.stringify({ id, idioma: name }) } }),
            remove: (id) => ({ service: 'delete_language', data: { id_language: id } }),
        }}
    />
);
