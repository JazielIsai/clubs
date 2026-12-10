import React from 'react'
import { useNavigate } from 'react-router-dom';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { useDataCollectionRequest } from '../../hooks/useDataCollectionRequest';
import { buildFileUrl } from '../../helpers';
import buhosItesi from '../../Assets/img/buhosItesi.jpg';

const formatDate = (value) => {
    if (!value) return '';
    const date = new Date(String(value).replace(' ', 'T'));
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Lista de clubs. La librería de tablas ofrece las vistas "Tabla" y "Galería" con
 * los mismos datos, búsqueda y filtros; la elección se recuerda en el navegador.
 */
export const ViewsClubs = () => {

    const navigate = useNavigate();

    const { dataCollectionRequest: clubs } = useDataCollectionRequest('get_all_clubs', 'all');

    const rows = clubs?.map( (club) => ({
        ...club,
        logo: { src: buildFileUrl(club.logo_club, buhosItesi), alt: `Logo del club ${club.name}` },
    }) ) ?? null;

    const openClub = (club) => navigate(`/admin/viewClubs/${club.id}/${encodeURIComponent(club.name)}`);

    return (
        <div className="container">
            <div className="ap-page-header">
                <div>
                    <div className="ap-eyebrow">Administración</div>
                    <h1>Clubs</h1>
                </div>
                <button className="btn btn-primary" onClick={() => navigate('/admin/registerClub')}>
                    Registrar club
                </button>
            </div>

            <DataTable
                caption={<span className='visually-hidden'>Clubs registrados</span>}
                rows={rows}
                searchable
                emptyMessage='Todavía no hay clubs registrados.'
                defaultLayout='gallery'
                allowLayoutChange
                layoutPreferencesKey='clubs-vista'
                gallery={{
                    imageField: 'logo',
                    titleField: 'name',
                    descriptionField: 'categoria_club',
                    aspectRatio: 'landscape',
                }}
                columns={[
                    { field: 'logo', headerName: 'Logo', type: 'image', imageFit: 'cover', searchable: false, sortable: false },
                    { field: 'name', headerName: 'Club', hideable: false },
                    { field: 'categoria_club', headerName: 'Categoría', filterable: true },
                    { field: 'especialidad_club', headerName: 'Especialidad', filterable: true },
                    { field: 'plantel', headerName: 'Plantel', filterable: true },
                    { field: 'fecha_creacion', headerName: 'Creado', renderCell: (value) => <span className='text-nowrap'>{formatDate(value)}</span> },
                    { field: 'estatus', headerName: 'Estatus', renderCell: (value) => <StatusBadge status={value} /> },
                ]}
                actions={[
                    { label: 'Ver club', variant: 'primary', onClick: openClub },
                ]}
            />
        </div>
    )
}
