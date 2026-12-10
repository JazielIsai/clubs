<?php

class UploadDocument {

    private const ALLOWED = array('pdf', 'doc', 'docx', 'csv', 'xml', 'ppt', 'pptx', 'jpg', 'jpeg', 'png', 'gif', 'txt');

    public function __construct() {

    }

    /**
     * Limpia un nombre (club, usuario) para usarlo como carpeta: evita rutas como
     * "../../" enviadas desde el cliente. Conserva letras con acento.
     */
    public static function safe_folder_name ($name) {
        $name = preg_replace('/[^\p{L}\p{N} _-]+/u', '', (string)$name);
        $name = trim($name);
        return $name === '' ? 'sin_nombre' : $name;
    }

    /**
     * @return array|string ['upload' => true, 'file_destination' => ruta] o un mensaje de error.
     */
    public function upload_file ($file_info, $path_destination, $define_size) {

        if (empty($file_info) || !is_array($file_info) || !isset($file_info['name'], $file_info['tmp_name'])) {
            return "No existe archivo";
        }

        $file_name = $file_info['name'];
        $file_tmp = $file_info['tmp_name'];
        $file_size = $file_info['size'];
        $file_error = $file_info['error'];

        $file_ext = strtolower(pathinfo($file_name, PATHINFO_EXTENSION));

        if (!in_array($file_ext, self::ALLOWED, true)) {
            return 'El archivo no es valido';
        }

        if ($file_error !== UPLOAD_ERR_OK) {
            return 'Hubo un error al subir el archivo';
        }

        if ($file_size > $define_size) {
            return 'El archivo es muy grande';
        }

        if (!file_exists($path_destination) && !mkdir($path_destination, 0755, true) && !is_dir($path_destination)) {
            return 'Error al crear la carpeta destino';
        }

        $path_destination = $path_destination . uniqid('', true) . '.' . $file_ext;

        if (!move_uploaded_file($file_tmp, $path_destination)) {
            return 'Error al subir el archivo';
        }

        return [
            'upload' => true,
            'file_destination' => $path_destination
        ];
    }

    public static function uploaded ($response) {
        return is_array($response) && !empty($response['upload']);
    }

    /** Borra un archivo subido previamente, solo si está dentro de Services/. */
    public static function delete_file ($path) {
        if (empty($path)) {
            return;
        }
        $real = realpath($path);
        $base = realpath(__DIR__ . '/..');
        if ($real !== false && $base !== false && strpos($real, $base) === 0 && is_file($real)) {
            unlink($real);
        }
    }

}
