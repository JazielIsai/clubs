<?php

class Evidences extends MethodsCrud {

    private $uploadDocument;

    public function __construct() {
        parent::__construct('clubs_itesi');

        $this->uploadDocument = new UploadDocument();
    }

    public function get_evidences_by_activity ($id_activity) {

        $query = "
            SELECT id, nombre, descripcion, fecha, ruta, id_actividad FROM evidencia WHERE id_actividad = ? ORDER BY id DESC;
        ";
        $params = array($id_activity);

        return $this->select_query($query, $params);
    }

    public function get_evidence_by_id ($id_evidence) {
        $query = "
            SELECT evidencia.id, evidencia.nombre, evidencia.descripcion, evidencia.fecha, evidencia.ruta,
                   evidencia.id_actividad, actividad.nombre AS nombre_actividad, actividad.id_club,
                   clubes.name AS nombre_club
            FROM evidencia
            INNER JOIN actividad ON actividad.id = evidencia.id_actividad
            INNER JOIN clubes ON clubes.id = actividad.id_club
            WHERE evidencia.id = ?;
        ";

        return $this->select_query($query, array($id_evidence));
    }

    /**
     * Actualiza nombre y descripción. Si llega un archivo en file_evidencia_info se
     * reemplaza el anterior. La ruta ya no se recibe del cliente: antes se podía
     * guardar cualquier ruta arbitraria.
     */
    public function update_evidence ($evidence_info) {

        if (!is_object($evidence_info) || empty($evidence_info->id) || empty(trim($evidence_info->nombre ?? ''))) {
            return 'Error: missing info.';
        }

        $current = $this->get_evidence_by_id($evidence_info->id);
        if (empty($current)) {
            return 'Error: missing info.';
        }
        $current = $current[0];

        $new_path = null;
        if (!empty($_FILES['file_evidencia_info']['name'])) {
            $path_destination = './clubs_files/' . (int)$current['id_club'] . '_'
                . UploadDocument::safe_folder_name($current['nombre_club'])
                . '/evidencias/' . (int)$current['id_actividad'] . '/';

            $response = $this->uploadDocument->upload_file($_FILES['file_evidencia_info'], $path_destination, 2097152);
            if (!UploadDocument::uploaded($response)) {
                return $response;
            }
            $new_path = $response['file_destination'];
        }

        $query = "UPDATE evidencia SET nombre = ?, descripcion = ?, ruta = ? WHERE id = ?";
        $data = array(
            trim($evidence_info->nombre),
            $evidence_info->descripcion ?? null,
            $new_path ?? $current['ruta'],
            $evidence_info->id
        );

        $result = $this->update_delete_query($query, array($data));

        if ($result !== false && $new_path !== null) {
            UploadDocument::delete_file($current['ruta']);
        }

        return $result;
    }

    public function delete_evidence ($id_evidence) {
        $current = $this->get_evidence_by_id($id_evidence);
        if (empty($current)) {
            return 0;
        }

        $result = $this->update_delete_query("DELETE FROM evidencia WHERE id = ?", array(array($id_evidence)));

        if ($result) {
            UploadDocument::delete_file($current[0]['ruta']);
        }

        return $result;
    }

    public function add_evidence ($new_evidence, $id_club, $nameClub)
    {
        if (!is_object($new_evidence) || empty($new_evidence->id_actividad)) {
            return 'Error: missing info.';
        }

        $path_destination = './clubs_files/' . (int)$id_club . '_' . UploadDocument::safe_folder_name($nameClub)
            . '/evidencias/' . (int)$new_evidence->id_actividad . '/';

        $response = $this->uploadDocument->upload_file($_FILES['file_evidencia_info'] ?? null, $path_destination, 2097152);

        if (UploadDocument::uploaded($response)) {
            $query = "INSERT INTO evidencia (nombre, descripcion, ruta, id_actividad) VALUES (?, ?, ?, ?)";
            $data = array(
                $new_evidence->nombre,
                $new_evidence->descripcion,
                $response['file_destination'],
                $new_evidence->id_actividad
            );
            return $this->insert_query($query, array($data));
        } else {
            return $response;
        }


    }
}