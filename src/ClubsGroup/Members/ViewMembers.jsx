import React, { useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from "../../Auth";
import { DataTableEdit } from "../../components/DataTable";
import { useDataCollectionRequest } from "../../hooks/useDataCollectionRequest";
import { AlertError, AlertToast, isOkResponse, requestPost } from "../../helpers";
import { confirmDialog } from "../../helpers/Alerts/AlertConfirmDialog";

export const ViewMembers = () => {

    const { club_id } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const { dataCollectionRequest: members, setDataCollectionRequest: setMembers } = useDataCollectionRequest(
        `get_users_by_club&club_id=${club_id}`,
        'all',
    );

    const { dataCollectionRequest: roles } = useDataCollectionRequest('get_all_rol_members_clubs', 'all');

    const base = user?.id_club == null ? '/admin' : '/club';

    const handleEdit = (member) => navigate(`${base}/members/edit/${club_id}/${member.id}`);

    const handleChangeRole = async (value, member) => {
        const previous = member.id_rol_member_club;
        const id_rol_member_club = parseInt(value, 10);

        // Se muestra el cambio de inmediato y se revierte si el servidor lo rechaza.
        setMembers( rows => rows.map( r => r.id === member.id ? { ...r, id_rol_member_club } : r ) );

        const formData = new FormData();
        formData.append('member_info', JSON.stringify({ id: parseInt(member.id, 10), id_rol_member_club }));

        const response = await requestPost('update_rol_member_club', formData);
        if (isOkResponse(response)) {
            AlertToast('Rol actualizado', 'success', 2500);
        } else {
            setMembers( rows => rows.map( r => r.id === member.id ? { ...r, id_rol_member_club: previous } : r ) );
            AlertError('Error', 'No se pudo actualizar el rol del miembro.');
        }
    }

    const handleDelete = async (member) => {
        const confirmed = await confirmDialog('¿Eliminar miembro?', `Se eliminará a ${member.nombre_completo} del club.`);
        if (!confirmed) return;

        const formData = new FormData();
        formData.append('id_member', member.id);

        const response = await requestPost('delete_member', formData);
        if (isOkResponse(response)) {
            setMembers( rows => rows.filter( r => r.id !== member.id ) );
            AlertToast('Miembro eliminado', 'success', 2500);
        } else {
            AlertError('Error', 'No se pudo eliminar el miembro.');
        }
    }

    return (
        <DataTableEdit
            caption={<span className='visually-hidden'>Miembros del club</span>}
            rows={roles ? members : null}
            emptyMessage='Este club todavía no tiene miembros.'
            columns={[
                { headerName: 'No. control', field: 'no_control', editable: false },
                { headerName: 'Nombre', field: 'nombre_completo', editable: false, hideable: false },
                {
                    headerName: 'Rol',
                    field: 'id_rol_member_club',
                    type: 'select',
                    sortable: false,
                    options: (roles ?? []).map( (rol) => ({ value: rol.id, label: rol.nombre }) ),
                    onValueChange: handleChangeRole,
                },
                { headerName: 'Correo', field: 'correo', editable: false },
                { headerName: 'Teléfono', field: 'telefono', editable: false },
                { headerName: 'Especialidad', field: 'especialidad_miembro', editable: false, filterable: true },
            ]}
            actions={[
                { label: 'Editar', iconName: 'edit', iconOnly: true, onClick: handleEdit },
                { label: 'Eliminar', iconName: 'delete', iconOnly: true, variant: 'danger', onClick: handleDelete },
            ]}
        />
    )
}
