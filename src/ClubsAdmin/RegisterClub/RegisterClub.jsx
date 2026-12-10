import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { AlertError, AlertSuccess, requestPost, isOkResponse } from '../../helpers';
import { useDataCollectionRequest } from '../../hooks/useDataCollectionRequest';
import { useForm } from '../../hooks/useForm'

const MAX_FILE_SIZE = 2 * 1024 * 1024; // mismo límite que el backend (2 MB)

const initialForm = {
    name_club: '',
    objective_club: '',
    id_specialty: '',
    id_category: '',
    id_campus: '',
    date_created: '',
};

/**
 * Sube un archivo del club con el id ya creado. Devuelve null si salió bien
 * o el nombre del archivo que falló.
 */
const uploadClubFile = async (service, infoField, fileField, file, clubId, clubName, label) => {
    if (!file) return null;

    const formData = new FormData();
    formData.append(infoField, JSON.stringify({ nombre: file.name, id_club: clubId }));
    formData.append('nameClub', clubName);
    formData.append(fileField, file);

    const response = await requestPost(service, formData);
    return isOkResponse(response) ? null : label;
}

export const RegisterClub = () => {

    const navigate = useNavigate();

    const { dataCollectionRequest: getCampuses } = useDataCollectionRequest('get_all_campuses', 'all');
    const { dataCollectionRequest: getSpecialties } = useDataCollectionRequest('get_all_clubs_speciality', 'all');
    const { dataCollectionRequest: getCategories } = useDataCollectionRequest('get_all_category_to_club', 'all');

    const { dataForm, onInputChange } = useForm(initialForm);

    // Antes los archivos se enviaban a 'add_club' en cuanto se elegían y el backend los
    // ignoraba; el logo ni siquiera se leía. Ahora se guardan y se suben al crear el club.
    const [ files, setFiles ] = useState({ plan: null, acta: null, logo: null });
    const [ sending, setSending ] = useState(false);

    const handleFile = (key) => (e) => {
        const file = e.target.files[0] ?? null;

        if (file && file.size > MAX_FILE_SIZE) {
            AlertError('Archivo muy grande', `${file.name} pesa más de 2 MB`);
            e.target.value = '';
            setFiles( prev => ({ ...prev, [key]: null }) );
            return;
        }

        setFiles( prev => ({ ...prev, [key]: file }) );
    }

    const handleSendPost = async (e) => {
        e.preventDefault();

        const body = {
            name: dataForm.name_club.trim(),
            objetivo: dataForm.objective_club.trim(),
            fecha_creacion: dataForm.date_created || null,
            estatus: "activo",
            id_plantel: parseInt(dataForm.id_campus),
            id_especialidad: parseInt(dataForm.id_specialty),
            id_categoria_club: parseInt(dataForm.id_category),
        }

        const required = [body.name, body.objetivo, body.id_plantel, body.id_especialidad, body.id_categoria_club];
        if (required.some( v => v === '' || Number.isNaN(v) )) {
            AlertError('Error', 'Nombre, objetivo, especialidad, categoría y plantel son obligatorios');
            return;
        }

        setSending(true);

        try {
            const formData = new FormData();
            formData.append('club_info', JSON.stringify(body));

            const response = await requestPost('add_club', formData);

            if (!isOkResponse(response)) {
                AlertError('Error', 'No se pudo registrar el club');
                return;
            }

            const clubId = parseInt(response.replace(/"/g, ''));

            const failed = (await Promise.all([
                uploadClubFile('add_new_planAnual', 'plan_info', 'file_plan_anual', files.plan, clubId, body.name, 'plan anual'),
                uploadClubFile('add_new_acta', 'acta_info', 'file_acta_constitutive', files.acta, clubId, body.name, 'acta constitutiva'),
                uploadClubFile('add_logo', 'logo_info', 'file_logo', files.logo, clubId, body.name, 'logo'),
            ])).filter(Boolean);

            if (failed.length > 0) {
                AlertError('Club registrado con avisos',
                    `El club se creó, pero no se pudo subir: ${failed.join(', ')}. Puedes subirlo desde "Editar club".`);
            } else {
                AlertSuccess('Registro exitoso', `El club ${body.name} se ha registrado correctamente`);
            }

            navigate('/admin/viewClubs');

        } finally {
            setSending(false);
        }
    }

    return (
        <section className="container" >

            <div className='ap-eyebrow'>Clubs</div>
            <h1 className='mb-4'>Registrar club</h1>

            <div>
                <form className="mt-4" onSubmit={handleSendPost}>

                    <div className="form-floating mb-3">
                        <input type="text" onChange={onInputChange} value={dataForm.name_club} className="form-control" id="name_club" placeholder="Ej: Ajedrez" name="name_club" />
                        <label htmlFor="name_club"> Nombre del Club: </label>
                    </div>

                    <div className="form-floating mb-3">
                        <input type="text" onChange={onInputChange} value={dataForm.objective_club} className="form-control" id="objective_club" placeholder="Objetivo..." name="objective_club" />
                        <label htmlFor="objective_club"> Objetivo del Club: </label>
                    </div>

                    <div className='row'>
                        <div className='col-12 col-md-6'>
                            <div className="form-floating mb-3">
                                <select onChange={onInputChange} value={dataForm.id_specialty} name='id_specialty' className="form-select" id="id_specialty">
                                    <option value="" disabled>Escoge la especialidad</option>
                                    {
                                        getSpecialties?.map( specialty => (
                                            <option key={specialty.id} value={specialty.id}> {specialty.nombre} </option>
                                        ))
                                    }
                                </select>
                                <label htmlFor="id_specialty">Especialidad</label>
                            </div>
                        </div>

                        <div className='col-12 col-md-6'>
                            <div className="form-floating mb-3">
                                <select onChange={onInputChange} value={dataForm.id_category} name='id_category' className="form-select" id="id_category">
                                    <option value="" disabled>Escoge la categoría</option>
                                    {
                                        getCategories?.map( category => (
                                            <option key={category.id} value={category.id}> {category.nombre} </option>
                                        ))
                                    }
                                </select>
                                <label htmlFor="id_category">Categoría del Club</label>
                            </div>
                        </div>
                    </div>

                    <div className='row'>
                        <div className='col-12 col-md-6'>
                            <div className="form-floating mb-3">
                                <select onChange={onInputChange} value={dataForm.id_campus} name='id_campus' className="form-select" id="id_campus">
                                    <option value="" disabled>Escoge el plantel</option>
                                    {
                                        getCampuses?.map( campus => (
                                            <option key={campus.id} value={campus.id}> {campus.nombre} </option>
                                        ))
                                    }
                                </select>
                                <label htmlFor="id_campus">Plantel</label>
                            </div>
                        </div>

                        <div className='col-12 col-md-6'>
                            <div className="input-group mb-3">
                                <label htmlFor="date_created" className={'input-group-text'} > Fecha de creación: </label>
                                <input type="date" onChange={onInputChange} value={dataForm.date_created} className="form-control" id="date_created" name="date_created" />
                            </div>
                        </div>
                    </div>

                    <div className="input-group mb-3">
                        <label htmlFor="annual_plan" className={'input-group-text'}> Plan anual </label>
                        <input type="file" accept=".pdf,.doc,.docx" className="form-control" id="annual_plan" onChange={handleFile('plan')} />
                    </div>

                    <div className="input-group mb-3">
                        <label htmlFor="constitutive_act" className={'input-group-text'} > Acta constitutiva </label>
                        <input type="file" accept=".pdf,.doc,.docx" className="form-control" id="constitutive_act" onChange={handleFile('acta')} />
                    </div>

                    <div className="input-group mb-3">
                        <label htmlFor="club_logo" className={'input-group-text'}> Logo del Club </label>
                        <input type="file" accept="image/png,image/jpeg,image/gif" className="form-control" id="club_logo" onChange={handleFile('logo')} />
                    </div>

                    <p className="text-muted small">
                        El presidente del club se asigna creando un usuario con rol "Presidente" para este club
                        en <strong>Usuarios → Crear nuevo usuario</strong>.
                    </p>

                    <div className="mb-3 d-flex justify-content-end ">
                        <input type="submit" className="btn btn-success" value={sending ? 'Guardando…' : 'Guardar registro'} disabled={sending} />
                    </div>
                </form>
            </div>

        </section>
    )
}
