<?php

class DBCnx {

    private string $host;
    private string $port;
    private string $user;
    private string $password;
    private string $charset = 'utf8mb4';
    private string $db;

    protected $pdo;

    /**
     * @param string|null $db Nombre de la base de datos. Si no se envía, se usa el
     *                        valor "database" de configuration.ini.
     */
    public function __construct($db = null) {

        // Ruta absoluta: parse_ini_file con ruta relativa depende del directorio de trabajo.
        $file = parse_ini_file(__DIR__ . '/configuration.ini', true);

        if ($file === false || !isset($file['database_clubs_itesi'])) {
            error_log('DBCnx: no se pudo leer config/configuration.ini');
            http_response_code(500);
            die('Error: configuration.');
        }

        $config = $file['database_clubs_itesi'];

        $this->host = $config['host'] ?? 'localhost';
        $this->port = (string)($config['port'] ?? '3306');
        $this->user = $config['username'] ?? '';
        $this->password = $config['password'] ?? '';
        // La base de datos configurada tiene prioridad: en producción el nombre
        // (u400281830_clubs) es distinto al de desarrollo (clubs_itesi).
        $this->db = $config['database'] ?? $db ?? '';
    }

    protected function Connection () {
       try {
           $cnx = "mysql:host={$this->host};port={$this->port};dbname={$this->db};charset={$this->charset}";
           $this->pdo = new PDO($cnx, $this->user, $this->password, [
               PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
               PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
               // rowCount() de UPDATE devuelve filas encontradas, no solo modificadas:
               // guardar un formulario sin cambios ya no se reporta como "fallido".
               PDO::MYSQL_ATTR_FOUND_ROWS => true,
           ]);
           return $this->pdo;

       } catch (PDOException $err) {
           // No se envía el mensaje al cliente: puede contener usuario/host de la BD.
           error_log('Error DB: ' . $err->getMessage());
           http_response_code(500);
           die('Error: database connection.');
       }
    }

    protected function Disconnect() {
        $this->pdo = null;
        return $this->pdo;
    }

}
