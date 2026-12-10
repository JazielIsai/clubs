import React from 'react';
import { CatalogManager } from '../../../../components/CatalogManager';

export const Abilitis = () => (
    <CatalogManager
        title='Habilidades'
        singular='habilidad'
        field='nombre'
        api={{
            list: 'get_all_skills',
            add: (name) => ({ service: 'insert_a_new_skill', data: { skill_info: name } }),
            update: (id, name) => ({ service: 'update_skill', data: { id_skill: id, name_skill: name } }),
            remove: (id) => ({ service: 'delete_skill', data: { id_skill: id } }),
        }}
    />
);
