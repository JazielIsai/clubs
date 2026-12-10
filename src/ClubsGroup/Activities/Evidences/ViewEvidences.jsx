import React, { useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from "../../../Auth";
import { DataTable } from "../../../components/DataTable";
import { StatusBadge } from "../../../components/StatusBadge";
import {useDataCollectionRequest} from "../../../hooks/useDataCollectionRequest";

export const ViewEvidences = () => {

    const { club_id } = useParams();

    const { user } = useContext(AuthContext);

    const navigate = useNavigate();


    const { dataCollectionRequest : getActivity } = useDataCollectionRequest(
        `get_activities_by_club&club_id=${club_id}`,
        'all'
    )


    const handleNavigateEvidenceByActivity = (activity) => {
        if (user.id_club != null) {
            navigate(`/club/activities/view_evidencie_by_activity/${activity?.id}/${encodeURIComponent(activity?.nombre ?? '')}`);
        } else {
            navigate(`/admin/activities/view_evidencie_by_activity/${activity?.id}/${encodeURIComponent(activity?.nombre ?? '')}`);
        }

    }

    return (
        <div className='container'>
            <div className='ap-page-header'>
                <div>
                    <div className='ap-eyebrow'>Club</div>
                    <h1>Evidencias</h1>
                </div>
            </div>
            <p className='text-muted'>Elige una actividad para ver o entregar sus evidencias.</p>
            <DataTable
                caption={<span className='visually-hidden'>Actividades con evidencias</span>}
                rows={getActivity}
                emptyMessage='Este club todavía no tiene actividades.'
                columns={[
                    { headerName: 'Actividad', field: 'nombre', hideable: false },
                    { headerName: 'Estatus', field: 'estatus', filterable: true, renderCell: (value) => <StatusBadge status={value} /> },
                    { headerName: 'Tipo de evidencia', field: 'tipo_evidencia' },
                ]}
                actions={[
                    { label: 'Ver evidencias', variant: 'primary', onClick: handleNavigateEvidenceByActivity },
                ]}
            />

        </div>
  )
}
