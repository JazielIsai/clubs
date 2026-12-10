import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../Auth';
import { DataTableEdit } from '../../../components/DataTable';
import { useDataCollectionRequest } from '../../../hooks/useDataCollectionRequest';
import { AlertError, AlertToast, isOkResponse, requestPost } from '../../../helpers';
import { confirmDialog } from '../../../helpers/Alerts/AlertConfirmDialog';

const formatDate = (value) => {
    if (!value) return '';
    const date = new Date(String(value).replace(' ', 'T'));
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' });
}

export const TableUsers = () => {

    const navigate = useNavigate();
    const { user: currentUser } = useContext(AuthContext);

    const { dataCollectionRequest: users, setDataCollectionRequest: setUsers } = useDataCollectionRequest('get_all_users', 'all');
    const { dataCollectionRequest: roles } = useDataCollectionRequest('get_all_roles', 'all');

    const isMe = (row) => String(row.id) === String(currentUser?.user_id);

    const handleChangeRole = async (value, row) => {
        const previous = row.id_rol;
        const id_rol = parseInt(value, 10);
        setUsers( rows => rows.map( r => r.id === row.id ? { ...r, id_rol } : r ) );

        const formData = new FormData();
        formData.append('user_rol_info', JSON.stringify({ id: row.id, id_rol }));

        const response = await requestPost('update_role_user', formData);
        if (isOkResponse(response)) {
            AlertToast('Rol actualizado', 'success', 2500);
        } else {
            setUsers( rows => rows.map( r => r.id === row.id ? { ...r, id_rol: previous } : r ) );
            AlertError('Error', response.includes('own role')
                ? 'No puedes cambiar tu propio rol.'
                : 'No se pudo actualizar el rol del usuario.');
        }
    }

    // Antes el botón "Eliminar" no hacía nada: su función estaba vacía y no existía el servicio.
    const handleDelete = async (row) => {
        const confirmed = await confirmDialog('¿Eliminar usuario?', `${row.nombre} (${row.correo}) ya no podrá iniciar sesión.`);
        if (!confirmed) return;

        const formData = new FormData();
        formData.append('id_user', row.id);

        const response = await requestPost('delete_user', formData);
        if (isOkResponse(response)) {
            setUsers( rows => rows.filter( r => r.id !== row.id ) );
            AlertToast('Usuario eliminado', 'success', 2500);
        } else {
            AlertError('Error', response.includes('yourself')
                ? 'No puedes eliminar tu propia cuenta.'
                : 'No se pudo eliminar el usuario.');
        }
    }

    return (
        <DataTableEdit
            caption={<span className='visually-hidden'>Usuarios del sistema</span>}
            rows={roles ? users : null}
            emptyMessage='No hay usuarios registrados.'
            columns={[
                { headerName: 'Nombre', field: 'nombre', editable: false, hideable: false },
                { headerName: 'Correo', field: 'correo', editable: false },
                { headerName: 'Club', field: 'club', editable: false, filterable: true, renderCell: (value) => value ?? <span className='text-muted'>—</span> },
                {
                    headerName: 'Rol',
                    field: 'id_rol',
                    type: 'select',
                    sortable: false,
                    options: (roles ?? []).map( (rol) => ({ value: rol.id, label: rol.nombre }) ),
                    onValueChange: handleChangeRole,
                },
                { headerName: 'Fecha de alta', field: 'fecha_creacion', editable: false, renderCell: (value) => <span className='text-nowrap'>{formatDate(value)}</span> },
            ]}
            actions={[
                { label: 'Editar', iconName: 'edit', iconOnly: true, onClick: (row) => navigate(`/admin/updateUser/${row.id}`) },
                { label: 'Eliminar', iconName: 'delete', iconOnly: true, variant: 'danger', onClick: (row) => isMe(row)
                    ? AlertError('No permitido', 'No puedes eliminar tu propia cuenta.')
                    : handleDelete(row) },
            ]}
        />
    )
}
