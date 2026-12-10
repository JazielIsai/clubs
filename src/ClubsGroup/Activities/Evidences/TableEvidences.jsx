import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../../Auth";
import { useFetch_RequestGet } from "../../../hooks/useFetchGet";
import Swal from "sweetalert2";
import { AlertToast, buildFileUrl, isOkResponse, requestPost } from "../../../helpers";
import { DataTable } from "../../../components/DataTable";

const formatDate = (value) => {
    if (!value) return '';
    const date = new Date(String(value).replace(' ', 'T'));
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('es-MX');
}

/**
 * Evidencias entregadas de una actividad. `refreshKey` vuelve a cargar la lista
 * (ej. después de subir una evidencia nueva).
 */
export const TableEvidences = ({ id_activity, club_id, refreshKey = 0 }) => {

    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    // El parámetro extra solo sirve para forzar una nueva petición al cambiar refreshKey.
    const { data } = useFetch_RequestGet(`get_evidences_by_activity&id_activity=${id_activity}&r=${refreshKey}`);

    const [ evidences, setEvidences ] = useState(null);

    useEffect( () => {
        if (data === null || data === undefined) return;
        try {
            const rows = JSON.parse(data);
            setEvidences(Array.isArray(rows) ? rows : []);
        } catch {
            setEvidences([]);
        }
    }, [data] )

    const handleEdit = (evidence) => {
        const base = user?.id_club == null ? '/admin' : '/club';
        navigate(`${base}/activities/evidences/edit/${club_id}/${evidence.id}`);
    }

    const handleDelete = async (evidence) => {
        const { isConfirmed } = await Swal.fire({
            title: '¿Eliminar evidencia?',
            text: `Se eliminará "${evidence.nombre}" y su archivo.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!isConfirmed) return;

        const formData = new FormData();
        formData.append('id_evidence', evidence.id);

        const response = await requestPost('delete_evidence', formData);
        if (isOkResponse(response)) {
            AlertToast('Evidencia eliminada', 'success', 3000);
            setEvidences( prev => prev.filter( e => e.id !== evidence.id ) );
        } else {
            AlertToast('No se pudo eliminar la evidencia', 'error', 3000);
        }
    }

    return (
        <div className='mt-4'>
            <h2 className='h5 mb-3'>Evidencias entregadas</h2>
            <DataTable
                caption={<span className='visually-hidden'>Evidencias entregadas</span>}
                rows={evidences}
                emptyMessage='Aún no hay evidencias para esta actividad.'
                columns={[
                    { headerName: 'Nombre', field: 'nombre', hideable: false },
                    { headerName: 'Descripción', field: 'descripcion' },
                    { headerName: 'Fecha', field: 'fecha', renderCell: (value) => <span className='text-nowrap'>{formatDate(value)}</span> },
                    {
                        headerName: 'Archivo', field: 'ruta', sortable: false, searchable: false,
                        renderCell: (value) => {
                            const url = buildFileUrl(value);
                            return url ? <a href={url} target="_blank" rel="noreferrer">Ver archivo</a> : null;
                        },
                    },
                ]}
                actions={[
                    { label: 'Editar', iconName: 'edit', iconOnly: true, onClick: handleEdit },
                    { label: 'Eliminar', iconName: 'delete', iconOnly: true, variant: 'danger', onClick: handleDelete },
                ]}
            />
        </div>
    )
}
