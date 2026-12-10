import { useState, useEffect } from "react";
import { useParams } from 'react-router-dom';
import { useFetch_RequestGet } from '../../../hooks/useFetchGet';
import {AlertToast, requestPost, isOkResponse} from "../../../helpers";
import { DataTableEdit } from "../../../components/DataTable";

const EDITABLE_FIELDS = ['observaciones', 'hab_desarrollada', 'competencia_conocer', 'calificacion'];

export const EvaluatePerformance = () => {

    const { idActivity, nameActivity } = useParams();

    const { data: evaluationMembers } = useFetch_RequestGet(`get_evaluation_member&id_activity=${idActivity}`);

    const [ getRowMembers, setRowMembers ] = useState(null);

    useEffect( ( ) => {
        if (evaluationMembers === null || evaluationMembers === undefined) return;
        try {
            const rows = JSON.parse(evaluationMembers);
            setRowMembers( Array.isArray(rows) ? rows : [] );
        } catch (err ) {
            setRowMembers([]);
        }
    } , [evaluationMembers] );

    // Cada fila tiene su propio borrador con Guardar/Cancelar (TableEdit en modo "save").
    const handleSave = async ( draft, original ) => {

        const body = { id: original.id };
        EDITABLE_FIELDS.forEach( field => {
            body[field] = draft[field] ?? null;
        });

        const formData = new FormData();
        formData.append('evaluation_member_info', JSON.stringify(body));

        const res = await requestPost('update_evaluation_member_by_activity', formData);
        if ( !isOkResponse(res) ) {
            throw new Error('No se pudo guardar la evaluación. Inténtalo de nuevo.');
        }
        setRowMembers( prev => prev.map( r => r.id === original.id ? { ...r, ...body } : r ) );
        AlertToast(`Evaluación de ${original.nombre_miembro} guardada`, "success", 2500);
    }

    return (
        <div className='container'>
            <div className='ap-page-header'>
                <div>
                    <div className='ap-eyebrow'>{nameActivity}</div>
                    <h1>Evaluar desempeño</h1>
                </div>
            </div>
            <p className='text-muted'>Edita los campos de un alumno y pulsa <strong>Guardar</strong> en su fila.</p>

            <DataTableEdit
                caption={<span className='visually-hidden'>Evaluación de los miembros</span>}
                rows={getRowMembers}
                editMode='save'
                onSave={handleSave}
                emptyMessage='No hay miembros por evaluar en esta actividad.'
                columns={[
                    { headerName: 'Miembro', field: 'nombre_miembro', editable: false, hideable: false },
                    { headerName: 'Observaciones', field: 'observaciones', type: 'textarea', rows: 2, sortable: false },
                    { headerName: 'Habilidad desarrollada', field: 'hab_desarrollada', type: 'text', sortable: false },
                    { headerName: 'Competencia a conocer', field: 'competencia_conocer', type: 'text', sortable: false },
                    { headerName: 'Calificación', field: 'calificacion', type: 'text', maxLength: 50 },
                ]}
            />
        </div>
    )

}
