import React, { useEffect, useState } from 'react';
import { DataTableEdit } from './DataTable';
import { useFetch_RequestGet } from '../hooks/useFetchGet';
import { AlertError, AlertToast, deleteErrorMessage, isOkResponse, requestPost } from '../helpers';
import { confirmDialog } from '../helpers/Alerts/AlertConfirmDialog';

const toFormData = (entries) => {
    const formData = new FormData();
    Object.entries(entries).forEach( ([key, value]) => formData.append(key, value) );
    return formData;
};

const required = (value) => String(value ?? '').trim() ? null : 'El nombre es obligatorio';

/**
 * Administración de un catálogo de un solo campo (planteles, categorías, idiomas…).
 *
 * Sustituye a los ocho componentes copiados que había. En aquellos, el texto editado
 * se guardaba en un único campo compartido por todas las filas: al pulsar "Actualizar"
 * en una fila se podía enviar el nombre escrito en otra. Ahora cada fila tiene su propio
 * borrador (TableEdit con editMode="save") y la lista se actualiza al guardar.
 *
 * `api`: { list, add(name) → {service, data}, update(id, name) → {...}, remove(id) → {...} }
 * `field`: columna de texto del catálogo (casi siempre 'nombre').
 */
export const CatalogManager = ({ title, singular, field = 'nombre', api }) => {

    const { data } = useFetch_RequestGet(api.list);
    const [ rows, setRows ] = useState(null);
    const [ newName, setNewName ] = useState('');
    const [ saving, setSaving ] = useState(false);

    useEffect( () => {
        if (data === null || data === undefined) return;
        try {
            const parsed = JSON.parse(data);
            setRows(Array.isArray(parsed) ? parsed : []);
        } catch {
            setRows([]);
        }
    }, [data] );

    const call = ({ service, data }) => requestPost(service, toFormData(data));

    const handleAdd = async (e) => {
        e.preventDefault();
        const name = newName.trim();
        if (!name) {
            AlertError('Falta el nombre', `Escribe el nombre del ${singular}.`);
            return;
        }
        setSaving(true);
        const response = await call(api.add(name));
        setSaving(false);
        if (isOkResponse(response)) {
            setRows( prev => [ ...(prev ?? []), { id: parseInt(String(response).replace(/"/g, ''), 10), [field]: name } ] );
            setNewName('');
            AlertToast(`Se agregó "${name}"`, 'success', 2500);
        } else {
            AlertError('Error', 'No se pudo guardar el registro.');
        }
    };

    const handleSave = async (draft, original) => {
        const name = String(draft[field] ?? '').trim();
        const response = await call(api.update(original.id, name));
        if (isOkResponse(response)) {
            setRows( prev => prev.map( row => row.id === original.id ? { ...row, [field]: name } : row ) );
            AlertToast('Se actualizó el registro', 'success', 2500);
        } else {
            // La tabla conserva el borrador y muestra este mensaje junto a la fila.
            throw new Error('No se pudo actualizar. Inténtalo de nuevo.');
        }
    };

    const handleDelete = async (row) => {
        const confirmed = await confirmDialog('¿Eliminar?', `Se eliminará "${row[field]}".`);
        if (!confirmed) return;
        const response = await call(api.remove(row.id));
        if (isOkResponse(response)) {
            setRows( prev => prev.filter( r => r.id !== row.id ) );
            AlertToast('Se eliminó el registro', 'success', 2500);
        } else {
            AlertError('No se pudo eliminar', deleteErrorMessage(response));
        }
    };

    return (
        <section className='ap-catalog'>
            <h2 className='h4 mb-3'>{title}</h2>

            <form className='ap-catalog-add' onSubmit={handleAdd}>
                <label className='visually-hidden' htmlFor={`new-${api.list}`}>Agregar {singular}</label>
                <input
                    id={`new-${api.list}`}
                    className='form-control'
                    placeholder={`Agregar ${singular}…`}
                    value={newName}
                    onChange={ (e) => setNewName(e.target.value) }
                    maxLength={100}
                />
                <button type='submit' className='btn btn-primary' disabled={saving}>Agregar</button>
            </form>

            <DataTableEdit
                caption={<span className='visually-hidden'>{title}</span>}
                rows={rows}
                editMode='save'
                onSave={handleSave}
                emptyMessage='Todavía no hay registros.'
                columns={[
                    { field, headerName: 'Nombre', type: 'text', maxLength: 100, validate: required },
                ]}
                actions={[
                    { label: 'Eliminar', iconName: 'delete', iconOnly: true, variant: 'danger', onClick: handleDelete },
                ]}
            />
        </section>
    );
};
