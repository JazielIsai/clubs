<?php
class Clubes extends MethodsCrud {

    public function __construct() {
        parent::__construct('clubs_itesi');
    }

    public function get_all_clubs () {

        $query = "
                SELECT clubes.id, clubes.name, clubes.objetivo, clubes.fecha_creacion, clubes.estatus,
                       plantel.nombre AS plantel, especialidad_club.nombre AS especialidad_club,
                       categoria_club.nombre AS categoria_club, logo_clubs.ruta AS logo_club
                FROM clubes
                INNER JOIN plantel ON clubes.id_plantel = plantel.id
                INNER JOIN especialidad_club ON clubes.id_especialidad = especialidad_club.id
                INNER JOIN categoria_club ON clubes.id_categoria_club = categoria_club.id
                LEFT JOIN logo_clubs ON logo_clubs.id = (
                    SELECT MAX(l.id) FROM logo_clubs l WHERE l.id_club = clubes.id
                );
                ";

        return $this->select_query($query);
    }

    public function get_club_by_id ($id) {

        $query = "
                SELECT clubes.id, clubes.name, clubes.objetivo, clubes.fecha_creacion, clubes.estatus,
                       clubes.id_plantel, clubes.id_especialidad, clubes.id_categoria_club,
                       plantel.nombre AS plantel, especialidad_club.nombre AS especialidad_club,
                       categoria_club.nombre AS categoria_club
                FROM clubes
                INNER JOIN plantel ON clubes.id_plantel = plantel.id
                INNER JOIN especialidad_club ON clubes.id_especialidad = especialidad_club.id
                INNER JOIN categoria_club ON clubes.id_categoria_club = categoria_club.id
                WHERE clubes.id = ?;
                ";

        $params = array($id);

        return $this->select_query($query, $params);
    }

    public function get_count_clubs () {
        $query = "SELECT COUNT(*) AS count_club FROM clubes;";
        return $this->select_query($query);
    }

    public function add_club ($club_info) {

        if (!is_object($club_info) || empty(trim($club_info->name ?? ''))
            || empty($club_info->id_plantel) || empty($club_info->id_especialidad) || empty($club_info->id_categoria_club)) {
            return 'Error: missing info.';
        }

        // La fecha de creación es opcional: si no llega se usa la fecha actual (default de la tabla).
        $fecha = $club_info->fecha_creacion ?? null;
        $valid_date = is_string($fecha) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha);

        $query = "
            INSERT INTO clubes (name, objetivo, estatus, id_plantel, id_especialidad, id_categoria_club, fecha_creacion)
            VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP));
        ";
        $params = array(trim($club_info->name), $club_info->objetivo ?? '', $club_info->estatus ?? 'activo',
            $club_info->id_plantel, $club_info->id_especialidad, $club_info->id_categoria_club,
            $valid_date ? $fecha : null);

        return $this->insert_query($query, array($params));
    }

    public function update_club ($club_info) {
        $query = "
        UPDATE clubes SET name = ?, objetivo = ?, estatus = ?, id_plantel = ?, 
        id_especialidad = ?, id_categoria_club = ?
        WHERE id = ?";

        $data = array(
            $club_info->name,
            $club_info->objetivo,
            $club_info->estatus,
            $club_info->id_plantel,
            $club_info->id_especialidad,
            $club_info->id_categoria_club,
            $club_info->id
        );

        return $this->update_delete_query($query, array($data));
    }

    public function delete_club ($id_club) {
        // Con las llaves foráneas, borrar el club borra en cascada sus miembros, actividades,
        // evidencias y archivos registrados; aquí se borran también los archivos del disco.
        $files = $this->select_query("
            SELECT ruta FROM logo_clubs WHERE id_club = ?
            UNION ALL SELECT ruta FROM archivos_plan_anual_club WHERE id_club = ?
            UNION ALL SELECT ruta FROM archivos_acta_constitutiva_club WHERE id_club = ?
            UNION ALL SELECT e.ruta FROM evidencia e INNER JOIN actividad a ON a.id = e.id_actividad WHERE a.id_club = ?
        ", array($id_club, $id_club, $id_club, $id_club));

        $result = $this->update_delete_query("DELETE FROM clubes WHERE id = ?", array(array($id_club)));

        if (is_int($result) && $result > 0) {
            foreach ($files as $file) {
                UploadDocument::delete_file($file['ruta']);
            }
        }

        return $result;
    }


}