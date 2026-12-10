import React, {useState} from 'react'
import {useForm} from "../../../hooks/useForm";
import {useParams} from "react-router-dom";
import {AlertError, AlertSuccess, requestPost, isOkResponse} from "../../../helpers";

export const AddEvidences = ({ onAdded }) => {

    const { club_id, name_club, id_activitie } = useParams();

    const { dataForm, onInputChange, onResetForm } = useForm({});

    const [getFile, setFile] = useState();
    const [sending, setSending] = useState(false);
    const [formKey, setFormKey] = useState(0); // reinicia los inputs después de enviar

    const handleFile = (e) => {
        setFile(e.target.files[0]);
    }

    const onHandleAddEvidence = (e) => {
        e.preventDefault();

        if (!dataForm?.nombre?.trim() || !getFile) {
            AlertError('Faltan datos', 'Escribe un nombre y selecciona un archivo');
            return;
        }

        if (getFile.size > 2 * 1024 * 1024) {
            AlertError('Archivo muy grande', 'El archivo no debe pesar más de 2 MB');
            return;
        }

        const body = {
            nombre: dataForm?.nombre,
            descripcion: dataForm?.descripcion,
            id_actividad: id_activitie
        }

        const formData = new FormData();
        formData.append('evidence_info', JSON.stringify(body));
        formData.append('id_club', club_id);
        formData.append('nameClub', name_club);
        formData.append('file_evidencia_info', getFile);


        setSending(true);

        requestPost('add_evidence', formData)
            .then( (res) => {
                // El backend devuelve el id insertado o un mensaje de error (texto).
                if (isOkResponse(res)) {
                    AlertSuccess('¡Entregada!','Evidencia agregada correctamente');
                    onResetForm();
                    setFile(undefined);
                    setFormKey( k => k + 1 );
                    onAdded?.();
                } else {
                    AlertError('Error', res.trim() || 'La evidencia no fue entregada')
                }
            } )
            .finally( () => setSending(false) )

    }


    return (
    <div className='container'>
        <form key={formKey}>

            <div className='form-floating mb-3'>
              <input type="text" className="form-control" onChange={onInputChange} id="floatingName" name={'nombre'} />
              <label htmlFor="floatingName">Nombre</label>
            </div>

            <div className='form-floating mb-3'>
              <input type="text" className="form-control" id="floatingDesc" onChange={onInputChange} name={'descripcion'}  />
              <label htmlFor="floatingDesc">Descripción</label>
            </div>

            <div className="input-group mb-3">
              <label className="input-group-text" htmlFor="inputGroupFile01" >Subir archivos</label>
              <input type="file" className="form-control" id="inputGroupFile01" onChange={handleFile}  name={'file_evidence[]'} />
            </div>

            <div className='d-flex justify-content-end'>
              <button className='btn btn-success' onClick={onHandleAddEvidence} disabled={sending}>
                {sending ? 'Enviando…' : 'Enviar evidencia'}
              </button>
            </div>

        </form>
    </div>
    )
}
