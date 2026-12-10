<?php

/**
 * Reglas de acceso por servicio. Se ejecuta antes del switch de services.php.
 *
 *  - PUBLIC_SERVICES: no requieren sesión.
 *  - ADMIN_SERVICES: solo el administrador (usuarios, catálogos, alta/baja de clubs).
 *  - El resto requiere sesión; los que reciben un club o un registro de un club
 *    se validan para que un usuario de club solo toque los datos de su propio club.
 */

const PUBLIC_SERVICES = [
    'existing_user',
    'check_session',
    'logout',
];

const ADMIN_SERVICES = [
    // usuarios
    'get_all_users', 'add_user', 'update_role_user', 'delete_user',
    // clubs
    'add_club', 'delete_club', 'delete club', 'get_count_clubs',
    'get_all_planAnual', 'get_all_acta',
    // catálogos
    'add_campuses', 'update_campuses', 'delete_campuses',
    'add_category_to_club', 'update_category_to_club', 'delete_category_to_club',
    'add_clubs_speciality', 'update_clubs_speciality', 'delete_clubs_speciality',
    'add_type_activity', 'update_type_activity', 'delete_type_activity',
    'insert_a_new_skill', 'update_skill', 'delete_skill',
    'insert_a_new_language', 'update_language', 'delete_language',
    'add_new_specialty', 'update_specialty', 'delete_specialty',
    'add_rol_member_club', 'update_name_rol_member_club', 'delete_rol_member_club',
    // datos de todos los clubs
    'get_all_members', 'get_existing_members', 'get_members_by_speciality',
    'get_all_presidents', 'get_all_incidencias',
];

/** Servicios GET cuyo parámetro es directamente el id de un club. */
const CLUB_ID_GET_PARAMS = [
    'get_club_by_id' => 'club_id',
    'get_activities_by_club' => 'club_id',
    'get_count_activities_by_club' => 'club_id',
    'get_users_by_club' => 'club_id',
    'get_existing_members_by_club' => 'club_id',
    'get_plan_anual_by_club_id' => 'club_id',
    'get_acta_constitutiva_by_club' => 'club_id',
    'get_logo_by_club' => 'id_club',
    'get_activities_by_id_club' => 'get_activities_by_id_club',
    'get_activities_in_progress_by_club' => 'activities_in_progress_by_club',
    'get_uninitiated_activities_by_club' => 'uninitiated_activities_by_club',
    'get_activities_completed_by_club' => 'activities_completed_by_club',
    'get_activities_per_semester_by_club' => 'activities_per_semester_by_club',
    'get_evidence_by_club' => 'evidence_by_club',
    'get_skills_developed_by_club' => 'skills_developed_by_club',
    'get_report_by_club' => 'club_id',
];

function authorize_request ($service, Auth $auth) {

    if (in_array($service, PUBLIC_SERVICES, true)) {
        return;
    }

    if (!$auth->is_logged()) {
        Auth::deny_unauthorized();
    }

    if ($auth->is_admin()) {
        return;
    }

    if (in_array($service, ADMIN_SERVICES, true)) {
        Auth::deny_forbidden();
    }

    if (!club_user_can($service, $auth)) {
        Auth::deny_forbidden();
    }
}

/** Reglas para un usuario de club (no administrador). */
function club_user_can ($service, Auth $auth) {

    if (isset(CLUB_ID_GET_PARAMS[$service])) {
        return $auth->can_access_club($_GET[CLUB_ID_GET_PARAMS[$service]] ?? null);
    }

    $json = function ($field) {
        if (!isset($_POST[$field])) {
            return null;
        }
        $data = json_decode($_POST[$field]);
        return is_object($data) ? $data : null;
    };

    switch ($service) {
        // --- Perfil: solo el propio ---
        case 'get_user_by_id':
            return $auth->is_self($_GET['user_id'] ?? null);
        case 'update_user':
            return $auth->is_self($json('user_info')->id ?? null);
        case 'add_photo':
            return $auth->is_self($json('photo_data')->id_user ?? null);

        // --- Club ---
        case 'update_club':
            return $auth->can_access_club($json('club_info')->id ?? null);
        case 'add_new_planAnual':
            return $auth->can_access_club($json('plan_info')->id_club ?? null);
        case 'add_new_acta':
            return $auth->can_access_club($json('acta_info')->id_club ?? null);
        case 'add_logo':
            return $auth->can_access_club($json('logo_info')->id_club ?? null);

        // --- Actividades ---
        case 'get_activities_by_id':
            return $auth->can_access_club($auth->club_of_activity($_GET['activities_id'] ?? null));
        case 'add_activity':
            return $auth->can_access_club($json('activity_info')->id_club ?? null);
        case 'update_activity':
            $info = $json('activity_info');
            // La actividad debe ser del club y no se puede mover a otro club.
            return $info !== null
                && $auth->can_access_club($auth->club_of_activity($info->id ?? null))
                && $auth->can_access_club($info->id_club ?? null);
        case 'delete_activity':
            return $auth->can_access_club($auth->club_of_activity($_POST['id_activity'] ?? null));
        case 'get_incidents_by_activity':
            return $auth->can_access_club($auth->club_of_activity($_GET['incidents_by_activity'] ?? null));
        case 'get_number_of_incidents_by_activity':
            return $auth->can_access_club($auth->club_of_activity($_GET['number_of_incidents_by_activity'] ?? null));

        // --- Evidencias ---
        case 'get_evidences_by_activity':
            return $auth->can_access_club($auth->club_of_activity($_GET['id_activity'] ?? null));
        case 'add_evidence':
            $info = $json('evidence_info');
            return $info !== null
                && $auth->can_access_club($_POST['id_club'] ?? null)
                && $auth->can_access_club($auth->club_of_activity($info->id_actividad ?? null));
        case 'update_evidence':
            return $auth->can_access_club($auth->club_of_evidence($json('evidence_info')->id ?? null));
        case 'get_evidence_by_id':
            return $auth->can_access_club($auth->club_of_evidence($_GET['id_evidence'] ?? null));
        case 'delete_evidence':
            return $auth->can_access_club($auth->club_of_evidence($_POST['id_evidence'] ?? null));

        // --- Evaluación de miembros ---
        case 'get_evaluation_member':
            return $auth->can_access_club($auth->club_of_activity($_GET['id_activity'] ?? null));
        case 'add_evaluation_member_by_activity':
            $info = $json('evaluation_member_info');
            return $info !== null
                && $auth->can_access_club($info->id_club ?? null)
                && $auth->can_access_club($auth->club_of_activity($info->id_actividad ?? null));
        case 'update_evaluation_member_by_activity':
            return $auth->can_access_club($auth->club_of_evaluation($json('evaluation_member_info')->id ?? null));

        // --- Miembros ---
        case 'get_members_by_id':
            return $auth->can_access_club($auth->club_of_member($_GET['member_id'] ?? null));
        case 'add_new_member_club':
            return $auth->can_access_club($json('member_info')->id_club ?? null);
        case 'update_member':
            $info = $json('member_info');
            return $info !== null
                && $auth->can_access_club($auth->club_of_member($info->id ?? null))
                && $auth->can_access_club($info->id_club ?? null);
        case 'update_rol_member_club':
            return $auth->can_access_club($auth->club_of_member($json('member_info')->id ?? null));
        case 'delete_member':
            return $auth->can_access_club($auth->club_of_member($_POST['id_member'] ?? null));

        // --- Lecturas generales permitidas a cualquier usuario con sesión ---
        // (catálogos para llenar formularios, lista de clubs, foto de perfil, eventos públicos)
        case 'get_all_roles':
        case 'get_photo_by_user':
        case 'get_all_clubs':
        case 'get_all_campuses':
        case 'get_all_category_to_club':
        case 'get_all_clubs_speciality':
        case 'get_all_type_activity':
        case 'get_all_skills':
        case 'get_all_idioms':
        case 'get_all_specialties':
        case 'get_all_rol_members_clubs':
        case 'get_rol_member_club_by_id':
        case 'get_public_activities':
        case 'get_count_activities_public':
            return true;
    }

    // Cualquier servicio nuevo queda cerrado hasta que se le asigne una regla.
    return false;
}
