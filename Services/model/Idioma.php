<?php
class Idioma extends MethodsCrud
{

    public function __construct()
    {
        parent::__construct('clubs_itesi');
    }

    public function get_all_idioms(){
        $query="SELECT * FROM idioma;";
        return $this->select_query($query);
    }

    public function insert_a_new_language($language_name){

        $query = "INSERT INTO idioma(idioma)VALUES (?);";
        $query_data=array($language_name);
        return $this->insert_query($query,array($query_data));
    }

    public function update_language ($language_info) {

        $query = "
            UPDATE idioma SET idioma = ?
            WHERE id = ?
        ";

        $params = array($language_info->idioma,
                        $language_info->id);

        return $this->update_delete_query($query, array($params));
    }

    public function delete_language ($id_language) {
        $query = "
            DELETE FROM idioma WHERE id = ?;
        ";
        $params = array($id_language);

        return $this->update_delete_query($query, array($params));
    }

}
