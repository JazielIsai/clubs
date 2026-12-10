import React from 'react';
import { CatalogManager } from '../../../../components/CatalogManager';

export const RolMember = () => (
    <CatalogManager
        title='Roles de miembro'
        singular='rol'
        field='nombre'
        api={{
            list: 'get_all_rol_members_clubs',
            add: (name) => ({ service: 'add_rol_member_club', data: { name_rol_to_member: name } }),
            update: (id, name) => ({ service: 'update_name_rol_member_club', data: { id_rol_member_club: id, name_rol_member_club: name } }),
            remove: (id) => ({ service: 'delete_rol_member_club', data: { id_rol_member_club: id } }),
        }}
    />
);
