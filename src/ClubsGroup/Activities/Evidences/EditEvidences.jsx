import React, { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../../../Auth';
import { useDataCollectionRequest } from '../../../hooks/useDataCollectionRequest';
import { AlertError, AlertToast, buildFileUrl, isOkResponse, requestPost } from '../../../helpers';

const MAX_FILE_SIZE = 2 * 1024 * 1024;

export const EditEvidences = () => {

  const { club_id, id_evidence } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const { dataCollectionRequest: evidence, error } = useDataCollectionRequest(
    `get_evidence_by_id&id_evidence=${id_evidence}`,
    'row'
  );

  const [ nombre, setNombre ] = useState('');
  const [ descripcion, setDescripcion ] = useState('');
  const [ file, setFile ] = useState(null);
  const [ sending, setSending ] = useState(false);

  useEffect(() => {
    if (evidence) {
      setNombre(evidence.nombre ?? '');
      setDescripcion(evidence.descripcion ?? '');
    }
  }, [evidence]);

  const goBack = () => {
    const base = user?.id_club == null ? '/admin' : '/club';
    if (evidence) {
      navigate(`${base}/activities/evidences/${club_id}/${encodeURIComponent(evidence.nombre_club)}/${evidence.id_actividad}/${encodeURIComponent(evidence.nombre_actividad)}`);
    } else {
      navigate(-1);
    }
  }

  const handleFile = (e) => {
    const selected = e.target.files[0] ?? null;
    if (selected && selected.size > MAX_FILE_SIZE) {
      AlertError('Archivo muy grande', 'El archivo no debe pesar más de 2 MB');
      e.target.value = '';
      setFile(null);
      return;
    }
    setFile(selected);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nombre.trim()) {
      AlertError('Faltan datos', 'El nombre es obligatorio');
      return;
    }

    const formData = new FormData();
    formData.append('evidence_info', JSON.stringify({
      id: parseInt(id_evidence),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
    }));
    if (file) {
      formData.append('file_evidencia_info', file);
    }

    setSending(true);
    const response = await requestPost('update_evidence', formData);
    setSending(false);

    if (isOkResponse(response)) {
      AlertToast('Evidencia actualizada', 'success', 3000);
      goBack();
    } else {
      AlertToast(response.trim() || 'No se pudo actualizar la evidencia', 'error', 3000);
    }
  }

  if (evidence === null && !error) {
    return <div className='container'><p className='text-muted'>Cargando evidencia…</p></div>;
  }

  if (!evidence) {
    return <div className='container'><div className='alert alert-warning'>No se encontró la evidencia.</div></div>;
  }

  const currentUrl = buildFileUrl(evidence.ruta);

  return (
    <div className='container' style={{ maxWidth: 720 }}>
        <h1 className='mb-1'>Editar evidencia</h1>
        <p className='text-muted'>Actividad: {evidence.nombre_actividad}</p>

        <form onSubmit={handleSubmit}>

            <div className='form-floating mb-3'>
              <input type="text" className="form-control" id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre" />
              <label htmlFor="nombre">Nombre</label>
            </div>

            <div className='form-floating mb-3'>
              <textarea className="form-control" id="descripcion" style={{ height: 120 }} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Descripción" />
              <label htmlFor="descripcion">Descripción</label>
            </div>

            <div className='mb-1'>
              Archivo actual: { currentUrl ? <a href={currentUrl} target="_blank" rel="noreferrer">Ver archivo</a> : 'sin archivo' }
            </div>
            <div className="input-group mb-3">
              <label className="input-group-text" htmlFor="archivo">Reemplazar archivo</label>
              <input type="file" className="form-control" id="archivo" onChange={handleFile} />
            </div>

            <div className='d-flex justify-content-end gap-2'>
              <button type="button" className='btn btn-secondary' onClick={goBack}>Cancelar</button>
              <button type="submit" className='btn btn-success' disabled={sending}>{sending ? 'Guardando…' : 'Guardar cambios'}</button>
            </div>

        </form>
    </div>
  )
}
