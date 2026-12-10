<?php

class ProfileUser extends MethodsCrud
{
    private $uploadDocument;

    public function __construct() {
        parent::__construct('clubs_itesi');

        $this->uploadDocument = new UploadDocument();

    }

    public function get_photo_by_user ($id_user)
    {
        $query = "SELECT id_foto, nombre, ruta FROM foto_usuario WHERE id_user = ?";

        $params = array($id_user);

        return $this->select_query($query, $params);
    }

    public function add_photo($photo_data, $nameUser)
    {
        if (!is_object($photo_data) || empty($photo_data->id_user)) {
            return 'Error: missing info.';
        }

        $id_user = (int)$photo_data->id_user;
        $path_destination = './users_files/' . $id_user . '_' . UploadDocument::safe_folder_name($nameUser) . '/photo/';

        $response = $this->uploadDocument->upload_file($_FILES['file_photo'] ?? null, $path_destination, 2097152);

        // Antes se borraba la foto anterior aunque la nueva no se hubiera subido.
        if (!UploadDocument::uploaded($response)) {
            return $response;
        }

        $current = $this->get_photo_by_user($id_user);

        if (count($current) > 0) {
            $query = "UPDATE foto_usuario SET nombre = ?, ruta = ? WHERE id_user = ?";
            $data = array($photo_data->nombre ?? null, $response['file_destination'], $id_user);

            $result = $this->update_delete_query($query, array($data));

            if ($result !== false) {
                UploadDocument::delete_file($current[0]['ruta']);
            }

            return $result;
        }

        $query = "INSERT INTO foto_usuario (nombre, ruta, id_user) VALUES (?, ?, ?);";
        $data = array($photo_data->nombre ?? null, $response['file_destination'], $id_user);

        return $this->insert_query($query, array($data));
    }
}
