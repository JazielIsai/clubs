<?php

class Users extends MethodsCrud {

    private $miembros;
    public function __construct()
    {
        parent::__construct('clubs_itesi');
        $this->miembros = new UsuariosMiembros();
    }

    public function get_all_users () {
        $query = "
            SELECT usuarios.id, usuarios.nombre, usuarios.correo, usuarios.fecha_creacion,
                   usuarios.id_rol, roles.nombre as rol_usuario,
                   usuarios.id_club, clubes.name AS club
            FROM usuarios
            INNER JOIN roles ON usuarios.id_rol = roles.id
            LEFT JOIN clubes ON usuarios.id_club = clubes.id
            ORDER BY usuarios.nombre;
        ";

        return $this->select_query($query);
    }

    /**
     * Valida las credenciales. Devuelve un arreglo con el usuario (sin contraseña)
     * o un string que empieza con "Error:" cuando falla.
     */
    public function existing_user ($email, $password) {

        if (empty(trim($email)) || empty(trim($password))) {
            return "Error: missing info.";
        }

        $user_exists = $this->get_user_by_email($email);

        if (empty($user_exists)) {
            return "Error: user not found.";
        }

        $user = $user_exists[0];
        $stored = $user['contraseña'];

        if (password_verify($password, $stored)) {
            if (password_needs_rehash($stored, PASSWORD_DEFAULT)) {
                $this->update_password($user['id'], $password);
            }
        } elseif (hash_equals((string)$stored, (string)$password)) {
            // Cuentas antiguas guardadas en texto plano: se migran a hash al iniciar sesión.
            $this->update_password($user['id'], $password);
        } else {
            return "Error: user not found.";
        }

        unset($user['contraseña']);

        return array($user);
    }

    public function get_user_by_id ($user_id) {
        $query = "
            SELECT usuarios.id, usuarios.nombre, usuarios.correo, usuarios.fecha_creacion,
                   usuarios.id_club, usuarios.id_rol
            FROM usuarios
            WHERE usuarios.id = ?;
        ";

        $params = array($user_id);

        return $this->select_query($query, $params);
    }

    public function add_user ($user_info) {

        if (!is_object($user_info)) {
            return "Error: missing info.";
        }

        $email = trim($user_info->correo ?? '');
        $password = $user_info->contraseña ?? '';
        $err = "";

        if(empty($email)){
            $err .= "Please enter email. ";
        }

        if(empty(trim($password))){
            $err .= "Please enter your password. ";
        }

        if (!empty($err)) {
            return "Error: " . $err;
        }

        if (!empty($this->get_user_by_email($email))) {
            return "Error: User already exists";
        }

        if (strlen(trim($password)) < 6) {
            return "Error: Password must have at least 6 characters";
        }

        if ($password !== ($user_info->confirm_contraseña ?? null)) {
            return "Error: Password did not match";
        }

        if (empty($user_info->nombre) || empty($user_info->id_rol)) {
            return "Error: Some of the following fields are empty: name, id_rol";
        }

        if (!$this->can_store_hash()) {
            return "Error: apply DataBase/migracion_hash_contrasenas.sql first";
        }

        $id_club = !empty($user_info->id_club) ? $user_info->id_club : null;
        $fecha_creacion = !empty($user_info->fecha_creacion) ? $user_info->fecha_creacion : date('Y-m-d');

        $query = "INSERT INTO usuarios (nombre, correo, contraseña, fecha_creacion, id_club, id_rol)
                VALUES (?, ?, ?, ?, ?, ?);";

        $data = array($user_info->nombre,
                    $email,
                    password_hash($password, PASSWORD_DEFAULT),
                    $fecha_creacion,
                    $id_club,
                    $user_info->id_rol);

        $id_user = $this->insert_query($query, array($data));

        // Solo se registra como miembro si el usuario se creó correctamente.
        if ($id_user && $id_club !== null) {
            $user_info->id_club = $id_club;
            $this->miembros->add_member_user($user_info);
        }

        return $id_user;
    }

    public function update_user ($user_info) {

        if (!is_object($user_info) || empty($user_info->id)) {
            return "Error: missing info.";
        }

        $id_club = !empty($user_info->id_club) ? $user_info->id_club : null;

        $query = "UPDATE usuarios SET nombre = ?, correo = ?, id_club = ?, id_rol = ?
        WHERE id = ?";

        $data = array($user_info->nombre, $user_info->correo, $id_club, $user_info->id_rol, $user_info->id);

        $result = $this->update_delete_query($query, array($data));

        // La contraseña solo cambia si se envía una nueva; se guarda con hash.
        $new_password = $user_info->contraseña ?? '';
        if ($result !== false && trim($new_password) !== '') {
            if (strlen(trim($new_password)) < 6) {
                return "Error: Password must have at least 6 characters";
            }
            $this->update_password($user_info->id, $new_password);
        }

        return $result;
    }

    /**
     * Elimina una cuenta de usuario. Su foto de perfil se borra en cascada (llave
     * foránea) y aquí se elimina también el archivo. El registro de miembro del club,
     * si existe, se conserva: el alumno sigue siendo miembro aunque ya no tenga cuenta.
     */
    public function delete_user ($id_user) {
        $id_user = (int)$id_user;
        if ($id_user <= 0) {
            return 'Error: missing info.';
        }

        $photo = $this->select_query("SELECT ruta FROM foto_usuario WHERE id_user = ?", array($id_user));

        $result = $this->update_delete_query("DELETE FROM usuarios WHERE id = ?", array(array($id_user)));

        if (is_int($result) && $result > 0 && is_array($photo)) {
            foreach ($photo as $row) {
                if (!empty($row['ruta'])) {
                    UploadDocument::delete_file($row['ruta']);
                }
            }
        }

        return $result;
    }

    public function update_role_user($user_rol_info){
        $query="UPDATE usuarios SET id_rol=? WHERE id=?;";
        $query_data=array($user_rol_info->id_rol,$user_rol_info->id);

        return $this->update_delete_query($query,array($query_data));
    }

    /**
     * password_hash() genera 60+ caracteres. Si la columna sigue como VARCHAR(50)
     * el hash se truncaría y el usuario no podría volver a entrar, así que primero
     * hay que aplicar DataBase/migracion_hash_contrasenas.sql.
     */
    private function can_store_hash () {
        $column = $this->select_query("SHOW COLUMNS FROM usuarios LIKE 'contraseña'");
        if (empty($column)) {
            return false;
        }
        if (preg_match('/\((\d+)\)/', $column[0]['Type'], $match)) {
            return (int)$match[1] >= 255;
        }
        // TEXT / sin longitud explícita
        return stripos($column[0]['Type'], 'text') !== false;
    }

    private function update_password ($id_user, $password) {
        if (!$this->can_store_hash()) {
            error_log('Users: la columna usuarios.contraseña es demasiado corta para guardar hashes.');
            return false;
        }

        $query = "UPDATE usuarios SET contraseña = ? WHERE id = ?;";
        $data = array(password_hash($password, PASSWORD_DEFAULT), $id_user);

        return $this->update_delete_query($query, array($data));
    }

    private function get_user_by_email ($email) {
        $query = "
            SELECT usuarios.id, usuarios.nombre, usuarios.correo, usuarios.contraseña,
                    usuarios.fecha_creacion, usuarios.id_rol, usuarios.id_club,
                    roles.nombre AS rol,
                    clubes.name AS club
            FROM usuarios
            INNER JOIN roles ON usuarios.id_rol = roles.id
            LEFT JOIN clubes ON usuarios.id_club = clubes.id
            WHERE usuarios.correo = ?;
        ";
        return $this->select_query($query, array($email));
    }

}
