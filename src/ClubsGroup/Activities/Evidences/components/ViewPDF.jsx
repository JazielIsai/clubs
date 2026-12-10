/**
 * Visor de PDF. Antes manipulaba el elemento por id y reasignaba la prop dentro del
 * efecto; ahora React actualiza el atributo `data` y `key` fuerza recargar el visor
 * al cambiar de archivo.
 */
export const ViewPDF = ( { pathFile = '' } ) => {
    return (
        <div className={'w-100 h-100 d-flex flex-column'}>
            {
                pathFile && (
                    <object
                        key={pathFile}
                        data={pathFile}
                        type="application/pdf"
                        width="100%"
                        height="100%"
                        aria-label="Vista previa del PDF"
                    >
                        <p className="p-3">No se puede mostrar el PDF. <a href={pathFile} target="_blank" rel="noreferrer">Ábrelo en otra pestaña</a>.</p>
                    </object>
                )
            }
        </div>
    )
}
