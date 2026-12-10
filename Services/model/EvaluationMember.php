<?php

class EvaluationMember extends MethodsCrud {

    public function __construct() {
        parent::__construct('clubs_itesi');
    }

    public function get_evaluation_member_by_activity ($id_activity) {
        $query = "
            SELECT * FROM evaluacion_miembro WHERE id_actividad = ?;
        ";

        $params = array($id_activity);

        return $this->select_query($query, $params);
    }

    public function get_evaluation_member ($id_activity) {
        $query = "
            SELECT CONCAT_WS(' ', miembros_club.nombre, miembros_club.apellido_paterno) AS nombre_miembro,
                   evaluacion_miembro.id, evaluacion_miembro.observaciones,
                   evaluacion_miembro.hab_desarrollada, evaluacion_miembro.competencia_conocer,
                   evaluacion_miembro.calificacion, evaluacion_miembro.id_miembro,
                   evaluacion_miembro.id_actividad,
                   actividad.nombre AS nombre_actividad
            FROM evaluacion_miembro
            RIGHT JOIN miembros_club ON miembros_club.id = evaluacion_miembro.id_miembro
            INNER JOIN actividad ON actividad.id = evaluacion_miembro.id_actividad
            WHERE evaluacion_miembro.id_actividad = ?;
        ";

        $params = array($id_activity);

        return $this->select_query($query, $params);
    }

    public function add_evaluation_member_by_activity ($evaluation_member_info) {

        if (!is_object($evaluation_member_info) || empty($evaluation_member_info->id_actividad)) {
            return 'Error: missing info.';
        }

        // Crea la fila de evaluación solo para los miembros que aún no la tienen.
        // Antes, si la actividad ya tenía evaluaciones, los miembros agregados después
        // al club nunca aparecían para ser evaluados.
        $query = "
            INSERT INTO evaluacion_miembro (id_actividad, id_miembro)
            SELECT ?, miembros_club.id FROM miembros_club
            WHERE miembros_club.id_club = ?
              AND NOT EXISTS (
                  SELECT 1 FROM evaluacion_miembro e
                  WHERE e.id_actividad = ? AND e.id_miembro = miembros_club.id
              );
        ";

        $params = array(
            $evaluation_member_info->id_actividad,
            $evaluation_member_info->id_club,
            $evaluation_member_info->id_actividad
        );

        return $this->insert_query($query, array($params));
    }

    public function update_evaluation_member_by_activity ($evaluation_member_info) {
        $query = "
            UPDATE evaluacion_miembro SET observaciones = ?, hab_desarrollada = ?, competencia_conocer = ?, calificacion = ?
            WHERE id = ?;
        ";

        $params = array(
                $evaluation_member_info->observaciones,
                $evaluation_member_info->hab_desarrollada,
                $evaluation_member_info->competencia_conocer,
                $evaluation_member_info->calificacion,
                $evaluation_member_info->id
        );

        return $this->update_delete_query($query, array($params));
    }




}