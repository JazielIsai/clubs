<?php

/**
 * Sesión del usuario y reglas de acceso de la API.
 *
 * - La sesión es una cookie de PHP (HttpOnly, SameSite=Lax) creada al iniciar sesión.
 * - En cada petición se vuelve a leer el usuario de la BD: si lo borran o le cambian
 *   el rol o el club, el cambio aplica de inmediato.
 * - Administrador: acceso total. Usuario de club: solo los datos de su propio club.
 */
class Auth extends MethodsCrud {

    private $user = null;
    private $loaded = false;

    public function __construct() {
        parent::__construct('clubs_itesi');
    }

    public static function start_session () {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

        session_name('CLUBSSESSID');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => $https,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }

    /** Guarda en la sesión al usuario que acaba de validar sus credenciales. */
    public function login ($user_row) {
        session_regenerate_id(true); // evita fijación de sesión
        $_SESSION['user_id'] = (int)$user_row['id'];
        $this->loaded = false;
    }

    public function logout () {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', [
                'expires' => time() - 42000,
                'path' => $params['path'],
                'secure' => $params['secure'],
                'httponly' => $params['httponly'],
                'samesite' => $params['samesite'] ?? 'Lax',
            ]);
        }
        session_destroy();
    }

    /** Usuario de la sesión (id, nombre, id_rol, id_club, rol) o null. */
    public function user () {
        if ($this->loaded) {
            return $this->user;
        }
        $this->loaded = true;

        if (empty($_SESSION['user_id'])) {
            return $this->user = null;
        }

        $rows = $this->select_query("
            SELECT usuarios.id, usuarios.nombre, usuarios.correo, usuarios.id_rol, usuarios.id_club,
                   roles.nombre AS rol, clubes.name AS club
            FROM usuarios
            INNER JOIN roles ON usuarios.id_rol = roles.id
            LEFT JOIN clubes ON usuarios.id_club = clubes.id
            WHERE usuarios.id = ?;
        ", array($_SESSION['user_id']));

        return $this->user = ($rows[0] ?? null);
    }

    public function is_logged () {
        return $this->user() !== null;
    }

    public function is_admin () {
        $user = $this->user();
        return $user !== null && $user['rol'] === 'Administrador';
    }

    public function is_self ($user_id) {
        $user = $this->user();
        return $user !== null && (int)$user['id'] === (int)$user_id;
    }

    /** ¿Puede el usuario actual ver/modificar los datos de ese club? */
    public function can_access_club ($club_id) {
        if ($this->is_admin()) {
            return true;
        }
        $user = $this->user();
        return $user !== null && $user['id_club'] !== null && $club_id !== null
            && (int)$user['id_club'] === (int)$club_id;
    }

    // --- Club al que pertenece cada registro (para validar peticiones por id) ---

    public function club_of_activity ($id_activity) {
        return $this->single_value("SELECT id_club FROM actividad WHERE id = ?", $id_activity);
    }

    public function club_of_member ($id_member) {
        return $this->single_value("SELECT id_club FROM miembros_club WHERE id = ?", $id_member);
    }

    public function club_of_evidence ($id_evidence) {
        return $this->single_value("
            SELECT actividad.id_club FROM evidencia
            INNER JOIN actividad ON actividad.id = evidencia.id_actividad
            WHERE evidencia.id = ?", $id_evidence);
    }

    public function club_of_evaluation ($id_evaluation) {
        return $this->single_value("
            SELECT actividad.id_club FROM evaluacion_miembro
            INNER JOIN actividad ON actividad.id = evaluacion_miembro.id_actividad
            WHERE evaluacion_miembro.id = ?", $id_evaluation);
    }

    private function single_value ($query, $id) {
        if ($id === null || $id === '') {
            return null;
        }
        $rows = $this->select_query($query, array($id));
        return $rows ? array_values($rows[0])[0] : null;
    }

    // --- Respuestas de error ---

    public static function deny_unauthorized () {
        http_response_code(401);
        echo 'Error: unauthorized.';
        exit;
    }

    public static function deny_forbidden () {
        http_response_code(403);
        echo 'Error: forbidden.';
        exit;
    }
}
