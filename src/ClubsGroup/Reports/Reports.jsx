import React, { useContext } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../../Auth";
import { useDataCollectionRequest } from "../../hooks/useDataCollectionRequest";
import { CardNumeric } from "../../components/CardNumeric";
import { DataTable } from "../../components/DataTable";

const TONES = { primary: 'blue', success: 'green', info: 'indigo', secondary: 'gray', danger: 'red', warning: 'orange' };

const StatCard = ({ value, label, tone = 'primary' }) => (
    <CardNumeric numeric={value} description={label} tone={TONES[tone]} />
);

/** Selector de club para el administrador (ruta /admin/reports). */
const ClubSelector = () => {
    const navigate = useNavigate();
    const { dataCollectionRequest: clubs } = useDataCollectionRequest('get_all_clubs', 'all');

    return (
        <div className="container">
            <div className="ap-page-header">
                <div>
                    <div className="ap-eyebrow">Administración</div>
                    <h1>Reportes</h1>
                </div>
            </div>
            <p className="text-muted">Elige un club para ver su reporte.</p>
            <div className="list-group">
                {
                    clubs?.map( (club) => (
                        <button key={club.id} type="button" className="list-group-item list-group-item-action"
                                onClick={() => navigate(`/admin/reports_by_club/${club.id}`)}>
                            {club.name}
                        </button>
                    ))
                }
            </div>
        </div>
    );
}

export const Reports = () => {

    const { club_id } = useParams();
    const { user } = useContext(AuthContext);

    const { dataCollectionRequest: report, error } = useDataCollectionRequest(
        club_id ? `get_report_by_club&club_id=${club_id}` : null,
        'all'
    );
    const { dataCollectionRequest: club } = useDataCollectionRequest(
        club_id ? `get_club_by_id&club_id=${club_id}` : null,
        'row'
    );

    if (!club_id) {
        return <ClubSelector />;
    }

    const activities = report?.actividades;

    return (
        <div className="container">
            <div className="ap-page-header">
                <div>
                    <div className="ap-eyebrow">Reporte</div>
                    <h1>{club?.name ?? ' '}</h1>
                </div>
                {
                    user?.id_club == null &&
                        <NavLink to="/admin/reports" className="btn btn-outline-secondary btn-sm">Cambiar club</NavLink>
                }
            </div>

            {
                (error || (report && !activities)) &&
                    <div className="alert alert-warning">No se pudo cargar el reporte.</div>
            }

            <h2 className="h5 mb-3">Actividades</h2>
            <div className="ap-stats">
                <StatCard value={activities?.total} label="Total" />
                <StatCard value={activities?.realizadas} label="Realizadas" tone="success" />
                <StatCard value={activities?.en_progreso} label="En progreso" tone="info" />
                <StatCard value={activities?.sin_comenzar} label="Sin comenzar" tone="secondary" />
                <StatCard value={activities?.canceladas} label="Canceladas" tone="danger" />
                <StatCard value={activities?.publicas} label="Públicas" tone="warning" />
            </div>

            <h2 className="h5 mb-3 ap-gap-section">Club</h2>
            <div className="ap-stats">
                <StatCard value={report?.miembros} label="Miembros" />
                <StatCard value={report?.evidencias} label="Evidencias entregadas" />
            </div>

            <h2 className="h5 mb-3 ap-gap-section">Habilidades desarrolladas</h2>
            {
                report?.habilidades?.length > 0 ? (
                    <div style={{maxWidth: 560}}>
                        <DataTable
                            caption={<span className="visually-hidden">Habilidades desarrolladas</span>}
                            rows={report.habilidades.map( (h) => ({ id: h.nombre, ...h, total: Number(h.total) }) )}
                            searchable={false}
                            defaultSort={{ field: 'total', direction: 'desc' }}
                            csvExport={{ filename: `habilidades-${club?.name ?? 'club'}.csv` }}
                            columns={[
                                { field: 'nombre', headerName: 'Habilidad' },
                                { field: 'total', headerName: 'Actividades' },
                            ]}
                        />
                    </div>
                ) : (
                    <p className="text-muted">Aún no hay actividades con habilidades registradas.</p>
                )
            }
        </div>
    )
}
