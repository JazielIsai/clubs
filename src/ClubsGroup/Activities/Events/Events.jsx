import { DataTable } from "../../../components/DataTable";
import { StatusBadge } from "../../../components/StatusBadge";
import { useDataCollectionRequest } from "../../../hooks/useDataCollectionRequest";

const formatDate = (value) => {
    if (!value) return '';
    const date = new Date(String(value).replace(' ', 'T'));
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
}

export const Events = () => {

    const { dataCollectionRequest : events } = useDataCollectionRequest('get_public_activities', 'all');

    return (
        <div className='container'>
            <div className='ap-page-header'>
                <div>
                    <div className='ap-eyebrow'>Todos los clubs</div>
                    <h1>Eventos públicos</h1>
                </div>
            </div>

            <DataTable
                caption={<span className='visually-hidden'>Eventos públicos</span>}
                rows={events}
                emptyMessage='No hay eventos públicos por ahora.'
                columns={[
                    { field: 'nombre', headerName: 'Evento', hideable: false },
                    { field: 'club', headerName: 'Club que organiza', filterable: true },
                    { field: 'fecha', headerName: 'Fecha', renderCell: (value) => <span className='text-nowrap'>{formatDate(value)}</span> },
                    { field: 'modalidad', headerName: 'Modalidad', filterable: true },
                    { field: 'estatus', headerName: 'Estatus', renderCell: (value) => <StatusBadge status={value} /> },
                ]}
            />
        </div>
    )
}
