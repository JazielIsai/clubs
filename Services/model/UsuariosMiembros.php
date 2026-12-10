<?php

class UsuariosMiembros extends MethodsCrud {

    public function __construct()
    {
        parent::__construct('clubs_itesi');
    }

    public function get_users_by_club($club_id) {
        $query = "
        SELECT miembros_club.id, miembros_club.no_control, miembros_club.nombre,
            miembros_club.apellido_paterno, miembros_club.apellido_materno, 
            CONCAT_WS(' ', miembros_club.nombre, miembros_club.apellido_paterno, miembros_club.apellido_materno) AS nombre_completo,
            miembros_club.sexo,
            miembros_club.correo, miembros_club.telefono, miembros_club.rango, miembros_club.semestre,
            miembros_club.id_especialidad, miembros_club.id_rol_member_club, miembros_club.id_club,
            especialidad_miebro.nombre AS especialidad_miembro, rol_miembro_club.nombre AS rol_miembro,
            clubes.name AS nombre_club
        FROM miembros_club
        LEFT JOIN especialidad_miebro ON miembros_club.id_especialidad = especialidad_miebro.id
        INNER JOIN rol_miembro_club ON miembros_club.id_rol_member_club = rol_miembro_club.id
        INNER JOIN clubes ON miembros_club.id_club= clubes.id
        WHERE clubes.id = ?;
        ";
        
        $params = array($club_id);

        return $this->select_query($query, $params);
    }

    public function get_members_by_id($member_id) {
        $query = "
        SELECT miembros_club.id, miembros_club.no_control, miembros_club.nombre,
            miembros_club.apellido_paterno, miembros_club.apellido_materno, 
            CONCAT_WS(' ', miembros_club.nombre, miembros_club.apellido_paterno, miembros_club.apellido_materno) AS nombre_completo,
            miembros_club.sexo,
            miembros_club.correo, miembros_club.telefono, miembros_club.rango, miembros_club.semestre,
            miembros_club.id_especialidad, miembros_club.id_rol_member_club, miembros_club.id_club,
            especialidad_miebro.nombre AS especialidad_miembro, rol_miembro_club.nombre AS rol_miembro,
            clubes.name AS nombre_club
        FROM miembros_club
        LEFT JOIN especialidad_miebro ON miembros_club.id_especialidad = especialidad_miebro.id
        INNER JOIN rol_miembro_club ON miembros_club.id_rol_member_club = rol_miembro_club.id
        INNER JOIN clubes ON miembros_club.id_club= clubes.id
        WHERE miembros_club.id = ?;
        ";

        $params = array($member_id);

        return $this->select_query($query, $params);
    }

    public function add_new_member_club($user_info) {
        $query = "
            INSERT INTO miembros_club (no_control, nombre, apellido_paterno, apellido_materno, 
                                       sexo, correo, telefono, rango, semestre, id_especialidad, 
                                       id_rol_member_club, id_club)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?);
        ";

        $data = array($user_info->no_control, $user_info->nombre, $user_info->apellido_paterno, $user_info->apellido_materno, $user_info->sexo, $user_info->correo, $user_info->telefono, $user_info->rango, $user_info->semestre, $user_info->id_especialidad, $user_info->id_rol_member_club, $user_info->id_club);

        return $this->insert_query($query, array($data));
    }

    public function add_member_user($user_info)
    {
        // El rol del usuario (tabla roles) no es el rol de miembro (tabla rol_miembro_club):
        // antes se guardaba el id de uno en el otro. Se busca por nombre (ej. "Presidente")
        // y si no existe se usa "Miembro".
        $role = $this->select_query("
            SELECT rmc.id FROM rol_miembro_club rmc
            WHERE rmc.nombre = (SELECT nombre FROM roles WHERE id = ?)
               OR rmc.nombre = 'Miembro'
            ORDER BY (rmc.nombre = 'Miembro') ASC, rmc.id ASC
            LIMIT 1;
        ", array($user_info->id_rol));

        if (empty($role)) {
            return false;
        }

        $query = "INSERT INTO miembros_club (no_control, nombre, apellido_paterno, apellido_materno, sexo, correo, telefono, rango, semestre, id_especialidad, id_rol_member_club, id_club)
                VALUES (NULL, ?, NULL, NULL, NULL, ?, NULL, NULL, NULL, NULL, ?, ?)";
        $data = array($user_info->nombre, $user_info->correo, $role[0]['id'], $user_info->id_club);

        return $this->insert_query($query, array($data));
    }

    public function get_all_members () {

        $query = "
                SELECT * FROM miembros_club;
                ";

        return $this->select_query($query);
    }

    public function get_existing_members(){
        $query = "
                SELECT COUNT(*) AS TotalMiembros FROM miembros_club; 
        ";
        return $this->select_query($query);
    }

    public function get_existing_members_by_club($id_club){
        $query = "
                SELECT COUNT(*) AS member_by_club FROM miembros_club 
                /*INNER JOIN clubes ON miembros_club.id_club= clubes.id*/ WHERE id_club = ?; 
        ";
        $params = array($id_club);
        return $this->select_query($query, $params);
    }

    public function get_members_by_speciality($id_speciality){
        $query = "
                SELECT * FROM miembros_club WHERE id_especialidad = ?;
        ";
        $params = array($id_speciality);
        return $this->select_query($query, $params);
    }

    public function update_member ($member_info) {
        $query = "
                UPDATE miembros_club SET no_control = ?, nombre = ?, apellido_paterno = ?, 
                apellido_materno = ?, sexo = ?, correo = ?, telefono = ?, rango = ?, semestre = ?, 
                id_especialidad = ?, id_rol_member_club = ?, id_club = ?
                WHERE id = ?";

        $data = array($member_info->no_control, $member_info->nombre, $member_info->apellido_paterno, 
                $member_info->apellido_materno, $member_info->sexo, $member_info->correo, $member_info->telefono, 
                $member_info->rango, $member_info->semestre, $member_info->id_especialidad, 
                $member_info->id_rol_member_club, $member_info->id_club, $member_info->id);

        return $this->update_delete_query($query, array($data));
    }

    public function update_rol_member_club ($member_info)
    {
        $query = "
                    UPDATE miembros_club SET id_rol_member_club = ?
                    WHERE id = ?;
                ";

        $data = array($member_info->id_rol_member_club, $member_info->id);

        return $this->update_delete_query($query, array($data));
    }

    public function delete_member ($id_member) {
        $query = "DELETE FROM miembros_club WHERE id = ?";

        $data = array($id_member);

        return $this->update_delete_query($query, array($data));
    }

    public function get_all_presidents() {
        $query = "SELECT * FROM miembros_club INNER JOIN rol_miembro_club ON miembros_club.id_rol_member_club=rol_miembro_club.id WHERE rol_miembro_club.nombre = 'Presidente';";
        return $this->select_query($query);
    }
  
}