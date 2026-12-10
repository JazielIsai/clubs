<?php

class LogoClub extends MethodsCrud
{
    private $uploadDocument;

    public function __construct() {
        parent::__construct('clubs_itesi');

        $this->uploadDocument = new UploadDocument();

    }

    public function get_logo_by_club ($id_club) {
        $query = "SELECT id, nombre, ruta FROM logo_clubs WHERE id_club = ? ORDER BY id DESC";

        $params = array($id_club);

        return $this->select_query($query, $params);
    }

    public function add_logo($logo_data, $nameClub) {

        if (!is_object($logo_data) || empty($logo_data->id_club)) {
            return 'Error: missing info.';
        }

        $id_club = (int)$logo_data->id_club;
        $path_destination = './clubs_files/' . $id_club . '_' . UploadDocument::safe_folder_name($nameClub) . '/logo/';

        $response = $this->uploadDocument->upload_file($_FILES['file_logo'] ?? null, $path_destination, 2097152);

        if (!UploadDocument::uploaded($response)) {
            return $response;
        }

        // Un club tiene un solo logo: si ya existe se reemplaza. Antes se insertaba
        // otra fila, la pantalla seguía mostrando el logo viejo y el club aparecía
        // duplicado en get_all_clubs (LEFT JOIN logo_clubs).
        $current = $this->get_logo_by_club($id_club);

        if (count($current) > 0) {
            $query = "UPDATE logo_clubs SET nombre = ?, ruta = ? WHERE id = ?";
            $data = array($logo_data->nombre ?? null, $response['file_destination'], $current[0]['id']);

            $result = $this->update_delete_query($query, array($data));

            if ($result !== false) {
                UploadDocument::delete_file($current[0]['ruta']);
            }

            return $result;
        }

        $query = "INSERT INTO logo_clubs (nombre, ruta, id_club) VALUES (?, ?, ?);";
        $data = array($logo_data->nombre ?? null, $response['file_destination'], $id_club);

        return $this->insert_query($query, array($data));
    }
}
