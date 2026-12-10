import React from 'react';
import { Table, TableEdit } from '@isai_dev/data_table_lib';

/**
 * Tablas del sistema basadas en @isai_dev/data_table_lib.
 *
 * Aplican los valores comunes de la app: español, búsqueda, orden por columna,
 * y paginación de 10 en 10. No se fija la columna de acciones (`pinActions`) porque en
 * la librería eso obliga a usar anchos fijos de 160 px por columna.
 * `rows === null` significa "todavía cargando" (así lo devuelve useDataCollectionRequest).
 * Cualquier prop se puede sobrescribir desde quien la usa.
 */
const commonProps = (rows, props) => {
    const total = Array.isArray(rows) ? rows.length : 0;
    return {
        locale: 'es',
        searchable: total > 5,
        sortable: true,
        paginationEnabled: total > 10,
        loading: rows === null || rows === undefined,
        rows: Array.isArray(rows) ? rows : [],
        className: 'ap-data-table',
        ...props,
    };
};

export const DataTable = ({ rows, ...props }) => <Table {...commonProps(rows, props)} />;

export const DataTableEdit = ({ rows, ...props }) => <TableEdit {...commonProps(rows, props)} />;
