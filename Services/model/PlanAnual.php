<?php
class PlanAnual extends MethodsCrud {

    private $uploadDocument;

    public function __construct() {
        parent::__construct('clubs_itesi');

        $this->uploadDocument = new UploadDocument();
    }

    public function get_all_planAnual () {

        $query = "
                    SELECT * FROM archivos_plan_anual_club
                ";
        return $this->select_query($query);
    }

    public function get_plan_anual_by_club_id ($id_club) {
        $query = "
                    SELECT * FROM archivos_plan_anual_club WHERE id_club = ? ORDER BY id DESC
                ";

        $params = array($id_club);

        return $this->select_query($query, $params);
    }

    public function add_new_planAnual ($plan_info, $nameClub) {

        $path_destination = './clubs_files/' . (int)$plan_info->id_club . '_' . UploadDocument::safe_folder_name($nameClub) . '/plan_anual/';

        $response = $this->uploadDocument->upload_file($_FILES['file_plan_anual'] ?? null, $path_destination, 2097152);

        if (UploadDocument::uploaded($response)) {
            $query = "
                        INSERT INTO archivos_plan_anual_club (nombre, ruta, id_club) 
                        VALUES (?, ?, ?);
                     ";

            $data = array (
                $plan_info->nombre,
                $response['file_destination'],
                $plan_info->id_club
            );

            return $this->insert_query($query, array($data));
        } else {
            return $response;
        }

    }





}