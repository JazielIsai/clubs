import React, { useContext, useRef, useState } from 'react'
import { useParams } from 'react-router-dom';
import { useDataCollectionRequest } from '../../hooks/useDataCollectionRequest';
import {useForm} from "../../hooks/useForm";
import {AlertToast, isOkResponse} from "../../helpers";
import {requestPost} from "../../helpers";
import logo_itesi_nombre from '../../Assets/img/LogoITESI.png';
import Swal from "sweetalert2";
import {AuthContext} from "../../Auth";
import {useProfilePhoto} from "../../Includes/useProfilePhoto";

export const UpdateUser = () => {

    const {user_id} = useParams();
    const { dataForm, onInputChange} = useForm({});
    const { user: sessionUser, editInfoUser } = useContext(AuthContext);

    const [enabledEdit, setEnabledEdit] = useState(true);
    const [previewImg, setPreviewImg] = useState(null); // vista previa mientras se sube
    const [photoVersion, setPhotoVersion] = useState(0); // fuerza recargar la foto al subir una nueva

    const refInputImg = useRef();

    const id = parseInt(user_id);
    const isOwnProfile = sessionUser?.user_id != null && parseInt(sessionUser.user_id) === id;
    const isAdmin = sessionUser?.rol_user === 'Administrador';

    const savedPhoto = useProfilePhoto(user_id, logo_itesi_nombre, photoVersion);
    const photoSrc = previewImg || savedPhoto;

    const { dataCollectionRequest: user } = useDataCollectionRequest(
        `get_user_by_id&user_id=${user_id}`,
        'row'
    );

    const { dataCollectionRequest: rolesUser } = useDataCollectionRequest(
        `get_all_roles`,
        'all'
    );

    const {dataCollectionRequest: clubUser} = useDataCollectionRequest(
        `get_all_clubs`,
        `all`
    );

    const uploadImgProfile = (file) =>{

        const photo_data ={
            id_user: id,
            nombre: file.name
        }

        const formData = new FormData();
        formData.append('photo_data', JSON.stringify(photo_data));
        formData.append('nameUser', user?.nombre ?? '');
        formData.append('file_photo', file);

        requestPost('add_photo', formData)
            .then((response) => {
                if (isOkResponse(response)) {
                    setPhotoVersion(Date.now());
                    AlertToast('Foto actualizada', 'success', 3000);
                } else {
                    AlertToast(response.trim() || 'No se pudo subir la foto', 'error', 3000);
                }
                setPreviewImg(null);
            })

    }

    const handleDisabled = () => {
        setEnabledEdit(!enabledEdit)
    }

    const handleClickChangeImg = () => {
        refInputImg.current.click();
    }

    const handleUploadImg = (e) => {
        const file = e.target.files[0];
        e.target.value = ''; // permite volver a elegir el mismo archivo

        if (!file) return; // el usuario canceló el selector

        if (!file.type.startsWith('image/')) {
            AlertToast('Selecciona una imagen (jpg, png o gif)', 'error', 3000);
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            Swal.fire({
                title: '¿Desea subir esta imagen?',
                imageUrl: reader.result,
                imageHeight: 150,
                showDenyButton: true,
                confirmButtonText: 'Aceptar',
                denyButtonText: 'Cancelar',
            }).then((result) => {
                // Swal siempre devuelve un objeto: antes se subía la foto aunque se cancelara.
                if (result.isConfirmed) {
                    setPreviewImg(reader.result);
                    uploadImgProfile(file);
                }
            })
        }
        reader.readAsDataURL(file);
    }

    const handleUpdate = (e) =>{
        e.preventDefault();

        // Si se tocó el select de club se respeta (incluido "Sin club"); si no, se conserva el actual.
        const id_club = 'id_club' in dataForm
            ? (dataForm.id_club === '' ? null : parseInt(dataForm.id_club))
            : (user?.id_club ?? null);

        const body = {
            id: id,
            nombre: dataForm?.nombre || user?.nombre,
            correo: dataForm?.correo || user?.correo,
            contraseña: dataForm?.contraseña || '', // vacío = no cambiar la contraseña
            id_rol: parseInt(dataForm?.id_rol || user?.id_rol),
            id_club,
        }

        const formData = new FormData();
        formData.append('user_info', JSON.stringify(body));
        requestPost('update_user', formData)
            .then( response => {
                if (isOkResponse(response)) {
                    AlertToast('Edición exitosa', 'success', 3000);
                    setEnabledEdit(true);

                    if (isOwnProfile) {
                        const club = clubUser?.find( c => String(c.id) === String(id_club) );
                        editInfoUser({ nombre: body.nombre, correo: body.correo, id_club, club: club?.name });
                    }
                } else {
                    AlertToast(response.includes('Password') ? 'La contraseña debe tener al menos 6 caracteres' : 'Edición fallida', 'error', 3000);
                }
            })

    }

    return (
        <div className="row justify-content-center align-content-center align-items-center m-4 mt-0">

            <div className="col-md-6 col-12 ">
                <div className="d-flex align-items-center justify-content-center">
                    <img className='img-fluid mx-auto' style={{width: '80%'}} src={logo_itesi_nombre} alt="Logo itesi" />
                </div>

            </div>

            <div className="col-md-6 col-12 ">
                <section className='container'>

                    <h1 className='mb-4'> {enabledEdit?"Mi perfil":"Editar usuario"} </h1>

                    <div className='text-center'>
                        <img className='img-fluid rounded-3' src={photoSrc} alt="Foto de perfil" title="Clic para cambiar la foto" onClick={handleClickChangeImg} style={{ width: '130px', height: '130px', borderRadius: '50%', objectFit: 'cover', cursor: 'pointer' }}/>
                        <input type="file" accept="image/png,image/jpeg,image/gif" className='d-none' ref={refInputImg} onChange={handleUploadImg}/>
                    </div>


                    <form>

                        <div className="form-group mt-3">
                            <label htmlFor="nombre"> Nombre del Usuario: </label>
                            <input disabled={enabledEdit} type="text" className="form-control" id="nombre" onChange={onInputChange} defaultValue={user?.nombre} placeholder="" name="nombre" />
                        </div>

                        <div className="form-group mt-3">
                            <label htmlFor="correo"> Email del Usuario: </label>
                            <input disabled={enabledEdit} type="text" className="form-control" onChange={onInputChange} defaultValue={user?.correo} id="correo" placeholder="Ej:" name="correo" />
                        </div>

                        <div className="form-group mt-3">
                            <label htmlFor="contraseña"> Nueva contraseña: </label>
                            <input disabled={enabledEdit} type="password" autoComplete="new-password" className="form-control" id="contraseña" onChange={onInputChange} placeholder="Déjalo vacío para no cambiarla" name="contraseña" />
                        </div>

                        {/* <div className="form-group mt-3">
                            <label for="password_user"> Confirmar Contraseña del Usuario: </label>
                            <input type="text" className="form-control" id="password_user" placeholder="Ej:" name="password_user" />
                        </div> */}

                        <div className="form-group mt-3">
                            <label htmlFor="id_rol"> Rol del Usuario: </label>
                            <select disabled={enabledEdit || !isAdmin} onChange={onInputChange} className="form-control" id="id_rol" name="id_rol" value={dataForm?.id_rol ?? user?.id_rol ?? ''}>
                                {
                                    rolesUser?.map( (rol) => (
                                        <option key={rol.id} value={rol.id}>{rol.nombre}</option>
                                    ))
                                }
                            </select>
                        </div>

                        <div className="form-group mt-3">  
                            <label htmlFor="id_club"> Club del Usuario: </label>
                            <select disabled={enabledEdit || !isAdmin} onChange={onInputChange} className="form-control" id="id_club" name="id_club" value={dataForm?.id_club ?? user?.id_club ?? ''}>
                                <option value=""> Sin club </option>
                                {
                                    clubUser?.map( (club) => (
                                        <option key={club.id} value={club.id}> {club.name} </option>
                                    ))
                                }
                            </select>
                        </div>
                        <div className="row justify-content-center">
                            <div className="col-6 mt-3 d-flex justify-content-center">
                                <input type="button" className={"btn ".concat(enabledEdit?"btn-primary":"btn-danger")} value={enabledEdit?"Editar usuario":"Cancelar"} id="" onClick={handleDisabled}/>
                            </div>

                            <div className="col-6 mt-3 d-flex justify-content-center">
                                <input disabled={enabledEdit} type="submit" className="btn btn-success" value="Guardar cambios" onClick={handleUpdate}/>
                            </div>
                        </div>


                    </form>

                </section>
            </div>



        </div>
    )
}