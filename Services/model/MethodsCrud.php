<?php

class MethodsCrud extends DBCnx
{

    public function __construct($db = null) {
        parent::__construct($db);
    }

    protected function select_query ($query, $params = []) {
        try {
            $prepare_consult = $this->Connection()->prepare($query);
            $prepare_consult->execute($params ?: null);

            $data = $prepare_consult->fetchAll(PDO::FETCH_ASSOC);

            $prepare_consult = null;
            $this->Disconnect();

            return $data;

        } catch (Throwable $err) {
            // PDOException no hereda de Error: antes no se capturaba y rompía la respuesta.
            error_log('Error in the method select_query -> ' . $err->getMessage());
            $this->Disconnect();
            return [];
        }

    }

    protected function insert_query ($query, $data) {

        try {
            $prepare_query = $this->Connection()->prepare($query);

            foreach ( $data as $row ) {
                $prepare_query->execute($row);
            }

            $id = $this->pdo->lastInsertId();

            $prepare_query = null;
            $this->Disconnect();

            return $id;

        } catch (Throwable $err) {
            error_log('Error in the method insert_query -> ' . $err->getMessage());
            $this->Disconnect();
            return false;
        }

    }

    protected function update_delete_query ($query, $data) {
        try {

            $prepare_query = $this->Connection()->prepare($query);

            $rowCount = 0;
            foreach ($data as $row) {
                $prepare_query->execute($row);
                $rowCount += $prepare_query->rowCount();
            }

            $prepare_query = null;
            $this->Disconnect();

            return $rowCount;

        } catch (Throwable $err) {
            error_log('Error in the method update_delete_query -> ' . $err->getMessage());
            $this->Disconnect();
            // 1451: se intenta borrar/cambiar un registro que otros usan (llave foránea).
            if ($err instanceof PDOException && ($err->errorInfo[1] ?? null) === 1451) {
                return 'Error: in use.';
            }
            return false;
        }
    }

}
