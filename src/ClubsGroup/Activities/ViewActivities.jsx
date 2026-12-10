import React, {useContext} from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import {AuthContext} from "../../Auth";
import {requestPost} from "../../helpers";
import { DataTable } from "../../components/DataTable";
import { StatusBadge } from "../../components/StatusBadge";
import {useDataCollectionRequest} from "../../hooks/useDataCollectionRequest";

const formatDate = (value) => {
    if (!value) return '';
    const date = new Date(String(value).replace(' ', 'T'));
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' });
}

export const ViewActivities = () => {

    const { club_id, club_name } = useParams();
    const navigate = useNavigate();

    const { user } = useContext(AuthContext); // Get the context

    const { dataCollectionRequest: getActivitiesByClub } = useDataCollectionRequest(
        `get_activities_by_club&club_id=${club_id}`,
        'all',
    );

    const handleNavigateToEditActivity = (dataRow) => {
        if ( user.id_club == null ) {
            navigate(`/admin/activities/edit/${club_id}/${dataRow?.id}`)
        } else {
            navigate(`/club/activities/edit/${club_id}/${dataRow?.id}`)
        }

    }

    const handleNavigateToSendEvidences = (dataRow) => {
        if (user.id_club == null) {
            navigate(`/admin/activities/evidences/${club_id}/${encodeURIComponent(club_name)}/${dataRow?.id}/${encodeURIComponent(dataRow?.nombre ?? '')}`)
        } else {
            navigate(`/club/activities/evidences/${club_id}/${encodeURIComponent(club_name)}/${dataRow?.id}/${encodeURIComponent(dataRow?.nombre ?? '')}`)
        }
    }

    const handleNavigateEvaluateMembers = (dataRow) => {

        const body = {
            id_actividad: parseInt(dataRow?.id),
            id_club: parseInt(club_id)
        }

        const formData = new FormData();
        formData.append('evaluation_member_info', JSON.stringify(body));

        // Se navega cuando el backend terminó de crear las filas de evaluación; antes se
        // navegaba de inmediato y la primera vez la tabla de evaluación salía vacía.
        requestPost('add_evaluation_member_by_activity', formData)
            .finally( () => {
                const base = user.id_club == null ? '/admin' : '/club';
                navigate(`${base}/activities/evaluateMember/${club_id}/${dataRow?.id}/${encodeURIComponent(dataRow?.nombre ?? '')}`)
            } )
    }

    return (
        <DataTable
            caption={<span className='visually-hidden'>Actividades del club</span>}
            rows={getActivitiesByClub}
            emptyMessage='Este club todavía no tiene actividades.'
            columns={[
                { headerName: 'Nombre', field: 'nombre', hideable: false },
                { headerName: 'Fecha', field: 'fecha', renderCell: (value) => <span className='text-nowrap'>{formatDate(value)}</span> },
                { headerName: 'Modalidad', field: 'modalidad', filterable: true },
                { headerName: 'Tipo de evidencia', field: 'tipo_evidencia' },
                { headerName: 'Responsable', field: 'responsable' },
                { headerName: 'Estatus', field: 'estatus', filterable: true, renderCell: (value) => <StatusBadge status={value} /> },
            ]}
            actions={[
                { label: 'Evidencias', variant: 'primary', onClick: handleNavigateToSendEvidences },
                { label: 'Evaluar', onClick: handleNavigateEvaluateMembers },
                { label: 'Editar', iconName: 'edit', iconOnly: true, onClick: handleNavigateToEditActivity },
            ]}
        />
    )
}
