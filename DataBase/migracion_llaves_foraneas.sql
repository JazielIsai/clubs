-- =====================================================================
--  Migración: llaves foráneas e integridad de datos (base existente)
-- =====================================================================
--  Para una base que ya tiene datos (producción: u400281830_clubs).
--  En una instalación nueva usa clubs_itesi.sql, que ya trae todo esto.
--
--  ANTES DE EMPEZAR: respalda la base.
--     mysqldump -u USUARIO -p u400281830_clubs > respaldo_antes_de_fk.sql
--
--  Pasos:
--   1. Ejecuta la SECCIÓN 1 (solo consulta). Todas las columnas deberían dar 0.
--   2. Si alguna no da 0, revisa esos registros y usa la SECCIÓN 2 para limpiarlos.
--      Viene comentada a propósito: borra datos. Descomenta solo lo que necesites.
--   3. Ejecuta la SECCIÓN 3. Si queda algún registro huérfano, esa llave falla con
--      un error (ERROR 1452) y no cambia nada. Corrígelo y vuelve a ejecutar el
--      script: las llaves que ya se crearon se saltan.
--
--  Qué pasa después al borrar:
--   - Un club: se borran sus miembros, actividades, evidencias, evaluaciones,
--     logo, plan anual y acta. Sus usuarios se quedan sin club (id_club = NULL).
--   - Una actividad: se borran sus evidencias, incidencias y evaluaciones.
--   - Un miembro: se borran sus evaluaciones.
--   - Un catálogo (plantel, categoría, especialidad, rol, habilidad, tipo de
--     actividad, idioma): ya no se puede borrar si algo lo usa.
-- =====================================================================

SET NAMES utf8mb4;


-- =====================================================================
--  SECCIÓN 1 · Diagnóstico (no modifica nada)
-- =====================================================================

SELECT
  (SELECT COUNT(*) FROM usuarios u LEFT JOIN roles r ON r.id = u.id_rol WHERE r.id IS NULL)                                  AS usuarios_sin_rol,
  (SELECT COUNT(*) FROM usuarios u LEFT JOIN clubes c ON c.id = u.id_club WHERE u.id_club IS NOT NULL AND c.id IS NULL)     AS usuarios_club_inexistente,
  (SELECT COUNT(*) FROM (SELECT correo FROM usuarios GROUP BY correo HAVING COUNT(*) > 1) d)                               AS correos_repetidos,
  (SELECT COUNT(*) FROM clubes c LEFT JOIN plantel p ON p.id = c.id_plantel WHERE p.id IS NULL)                             AS clubes_sin_plantel,
  (SELECT COUNT(*) FROM clubes c LEFT JOIN especialidad_club e ON e.id = c.id_especialidad WHERE e.id IS NULL)              AS clubes_sin_especialidad,
  (SELECT COUNT(*) FROM clubes c LEFT JOIN categoria_club k ON k.id = c.id_categoria_club WHERE k.id IS NULL)               AS clubes_sin_categoria;

SELECT
  (SELECT COUNT(*) FROM logo_clubs x LEFT JOIN clubes c ON c.id = x.id_club WHERE c.id IS NULL)                             AS logos_huerfanos,
  (SELECT COUNT(*) FROM archivos_plan_anual_club x LEFT JOIN clubes c ON c.id = x.id_club WHERE c.id IS NULL)               AS planes_huerfanos,
  (SELECT COUNT(*) FROM archivos_acta_constitutiva_club x LEFT JOIN clubes c ON c.id = x.id_club WHERE c.id IS NULL)        AS actas_huerfanas,
  (SELECT COUNT(*) FROM foto_usuario f LEFT JOIN usuarios u ON u.id = f.id_user WHERE u.id IS NULL)                         AS fotos_huerfanas;

SELECT
  (SELECT COUNT(*) FROM miembros_club m LEFT JOIN clubes c ON c.id = m.id_club WHERE c.id IS NULL)                          AS miembros_club_inexistente,
  (SELECT COUNT(*) FROM miembros_club m LEFT JOIN rol_miembro_club r ON r.id = m.id_rol_member_club WHERE r.id IS NULL)    AS miembros_sin_rol,
  (SELECT COUNT(*) FROM miembros_club m LEFT JOIN especialidad_miebro e ON e.id = m.id_especialidad
     WHERE m.id_especialidad IS NOT NULL AND e.id IS NULL)                                                                   AS miembros_especialidad_inexistente;

SELECT
  (SELECT COUNT(*) FROM actividad a LEFT JOIN clubes c ON c.id = a.id_club WHERE c.id IS NULL)                              AS actividades_club_inexistente,
  (SELECT COUNT(*) FROM actividad a LEFT JOIN habilidades h ON h.id = a.id_habilidad_desarrollada WHERE h.id IS NULL)       AS actividades_sin_habilidad,
  (SELECT COUNT(*) FROM actividad a LEFT JOIN tipo_actividad t ON t.id = a.id_tipo_actividad WHERE t.id IS NULL)            AS actividades_sin_tipo,
  (SELECT COUNT(*) FROM actividad a LEFT JOIN idioma i ON i.id = a.id_idioma WHERE i.id IS NULL)                            AS actividades_sin_idioma,
  (SELECT COUNT(*) FROM evidencia e LEFT JOIN actividad a ON a.id = e.id_actividad WHERE a.id IS NULL)                      AS evidencias_huerfanas,
  (SELECT COUNT(*) FROM incidencias i LEFT JOIN actividad a ON a.id = i.id_actividad WHERE a.id IS NULL)                    AS incidencias_huerfanas,
  (SELECT COUNT(*) FROM evaluacion_miembro v LEFT JOIN actividad a ON a.id = v.id_actividad WHERE a.id IS NULL)             AS evaluaciones_sin_actividad,
  (SELECT COUNT(*) FROM evaluacion_miembro v LEFT JOIN miembros_club m ON m.id = v.id_miembro
     WHERE v.id_miembro IS NOT NULL AND m.id IS NULL)                                                                        AS evaluaciones_sin_miembro,
  (SELECT COUNT(*) FROM (SELECT 1 FROM evaluacion_miembro GROUP BY id_actividad, id_miembro HAVING COUNT(*) > 1) d)          AS evaluaciones_repetidas;


-- =====================================================================
--  SECCIÓN 2 · Limpieza (COMENTADA: borra o modifica datos)
-- =====================================================================
--  Descomenta solo las líneas cuyo contador de la sección 1 no fue 0.
--  Los archivos de logos, planes, actas y evidencias huérfanos se quedan en
--  Services/clubs_files/ y se pueden borrar a mano.

-- Usuarios cuyo club ya no existe -> sin club
-- UPDATE usuarios u LEFT JOIN clubes c ON c.id = u.id_club SET u.id_club = NULL WHERE u.id_club IS NOT NULL AND c.id IS NULL;

-- Miembros con especialidad inexistente -> sin especialidad
-- UPDATE miembros_club m LEFT JOIN especialidad_miebro e ON e.id = m.id_especialidad SET m.id_especialidad = NULL WHERE m.id_especialidad IS NOT NULL AND e.id IS NULL;

-- Registros que apuntan a un club / actividad / miembro / usuario que ya no existe
-- DELETE x FROM logo_clubs x LEFT JOIN clubes c ON c.id = x.id_club WHERE c.id IS NULL;
-- DELETE x FROM archivos_plan_anual_club x LEFT JOIN clubes c ON c.id = x.id_club WHERE c.id IS NULL;
-- DELETE x FROM archivos_acta_constitutiva_club x LEFT JOIN clubes c ON c.id = x.id_club WHERE c.id IS NULL;
-- DELETE f FROM foto_usuario f LEFT JOIN usuarios u ON u.id = f.id_user WHERE u.id IS NULL;
-- DELETE m FROM miembros_club m LEFT JOIN clubes c ON c.id = m.id_club WHERE c.id IS NULL;
-- DELETE a FROM actividad a LEFT JOIN clubes c ON c.id = a.id_club WHERE c.id IS NULL;
-- DELETE e FROM evidencia e LEFT JOIN actividad a ON a.id = e.id_actividad WHERE a.id IS NULL;
-- DELETE i FROM incidencias i LEFT JOIN actividad a ON a.id = i.id_actividad WHERE a.id IS NULL;
-- DELETE v FROM evaluacion_miembro v LEFT JOIN actividad a ON a.id = v.id_actividad WHERE a.id IS NULL;
-- DELETE v FROM evaluacion_miembro v LEFT JOIN miembros_club m ON m.id = v.id_miembro WHERE v.id_miembro IS NOT NULL AND m.id IS NULL;

-- Evaluaciones repetidas (mismo miembro y actividad): se conserva la de menor id
-- DELETE v1 FROM evaluacion_miembro v1 INNER JOIN evaluacion_miembro v2
--   ON v1.id_actividad = v2.id_actividad AND v1.id_miembro = v2.id_miembro AND v1.id > v2.id;

-- Usuarios, miembros o actividades sin rol / catálogo válido: no se corrigen solos,
-- asigna un valor válido a mano, por ejemplo:
-- UPDATE miembros_club SET id_rol_member_club = (SELECT id FROM rol_miembro_club WHERE nombre = 'Miembro' LIMIT 1)
--   WHERE id_rol_member_club NOT IN (SELECT id FROM rol_miembro_club);

-- Correos repetidos en usuarios: revisa con
--   SELECT correo, GROUP_CONCAT(id) FROM usuarios GROUP BY correo HAVING COUNT(*) > 1;
-- y cambia o borra los duplicados a mano.


-- =====================================================================
--  SECCIÓN 3 · Estructura y llaves foráneas
-- =====================================================================

-- Columnas: contraseñas con hash (migracion_hash_contrasenas.sql), correos más largos,
-- y las tablas de archivos en InnoDB (logo_clubs se creó sin ENGINE).
ALTER TABLE usuarios MODIFY `contraseña` VARCHAR(255) NOT NULL,
                     MODIFY correo VARCHAR(100) NOT NULL,
                     MODIFY id_club INT NULL;
ALTER TABLE miembros_club MODIFY correo VARCHAR(100) NOT NULL,
                          MODIFY id_especialidad INT NULL;
ALTER TABLE especialidad_miebro MODIFY nombre VARCHAR(100) NOT NULL;
ALTER TABLE logo_clubs ENGINE=InnoDB;
ALTER TABLE foto_usuario ENGINE=InnoDB;

-- Cada restricción se crea solo si todavía no existe: el script se puede volver a
-- ejecutar sin errores después de corregir un huérfano.

-- usuarios
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'usuarios' AND CONSTRAINT_NAME = 'uq_usuarios_correo') = 0,
  'ALTER TABLE usuarios ADD CONSTRAINT uq_usuarios_correo UNIQUE (correo)', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- evaluacion_miembro
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'evaluacion_miembro' AND CONSTRAINT_NAME = 'uq_evaluacion_miembro') = 0,
  'ALTER TABLE evaluacion_miembro ADD CONSTRAINT uq_evaluacion_miembro UNIQUE (id_actividad, id_miembro)', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- usuarios
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'usuarios' AND CONSTRAINT_NAME = 'fk_usuarios_rol') = 0,
  'ALTER TABLE usuarios ADD CONSTRAINT fk_usuarios_rol FOREIGN KEY (id_rol) REFERENCES roles (id) ON UPDATE CASCADE ON DELETE RESTRICT', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'usuarios' AND CONSTRAINT_NAME = 'fk_usuarios_club') = 0,
  'ALTER TABLE usuarios ADD CONSTRAINT fk_usuarios_club FOREIGN KEY (id_club) REFERENCES clubes (id) ON UPDATE CASCADE ON DELETE SET NULL', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- foto_usuario
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'foto_usuario' AND CONSTRAINT_NAME = 'fk_foto_usuario') = 0,
  'ALTER TABLE foto_usuario ADD CONSTRAINT fk_foto_usuario FOREIGN KEY (id_user) REFERENCES usuarios (id) ON UPDATE CASCADE ON DELETE CASCADE', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- clubes
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'clubes' AND CONSTRAINT_NAME = 'fk_clubes_plantel') = 0,
  'ALTER TABLE clubes ADD CONSTRAINT fk_clubes_plantel FOREIGN KEY (id_plantel) REFERENCES plantel (id) ON UPDATE CASCADE ON DELETE RESTRICT', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'clubes' AND CONSTRAINT_NAME = 'fk_clubes_especialidad') = 0,
  'ALTER TABLE clubes ADD CONSTRAINT fk_clubes_especialidad FOREIGN KEY (id_especialidad) REFERENCES especialidad_club (id) ON UPDATE CASCADE ON DELETE RESTRICT', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'clubes' AND CONSTRAINT_NAME = 'fk_clubes_categoria') = 0,
  'ALTER TABLE clubes ADD CONSTRAINT fk_clubes_categoria FOREIGN KEY (id_categoria_club) REFERENCES categoria_club (id) ON UPDATE CASCADE ON DELETE RESTRICT', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- logo_clubs
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'logo_clubs' AND CONSTRAINT_NAME = 'fk_logo_club') = 0,
  'ALTER TABLE logo_clubs ADD CONSTRAINT fk_logo_club FOREIGN KEY (id_club) REFERENCES clubes (id) ON UPDATE CASCADE ON DELETE CASCADE', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- archivos_plan_anual_club
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'archivos_plan_anual_club' AND CONSTRAINT_NAME = 'fk_plan_anual_club') = 0,
  'ALTER TABLE archivos_plan_anual_club ADD CONSTRAINT fk_plan_anual_club FOREIGN KEY (id_club) REFERENCES clubes (id) ON UPDATE CASCADE ON DELETE CASCADE', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- archivos_acta_constitutiva_club
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'archivos_acta_constitutiva_club' AND CONSTRAINT_NAME = 'fk_acta_club') = 0,
  'ALTER TABLE archivos_acta_constitutiva_club ADD CONSTRAINT fk_acta_club FOREIGN KEY (id_club) REFERENCES clubes (id) ON UPDATE CASCADE ON DELETE CASCADE', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- miembros_club
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'miembros_club' AND CONSTRAINT_NAME = 'fk_miembros_especialidad') = 0,
  'ALTER TABLE miembros_club ADD CONSTRAINT fk_miembros_especialidad FOREIGN KEY (id_especialidad) REFERENCES especialidad_miebro (id) ON UPDATE CASCADE ON DELETE RESTRICT', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'miembros_club' AND CONSTRAINT_NAME = 'fk_miembros_rol') = 0,
  'ALTER TABLE miembros_club ADD CONSTRAINT fk_miembros_rol FOREIGN KEY (id_rol_member_club) REFERENCES rol_miembro_club (id) ON UPDATE CASCADE ON DELETE RESTRICT', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'miembros_club' AND CONSTRAINT_NAME = 'fk_miembros_club') = 0,
  'ALTER TABLE miembros_club ADD CONSTRAINT fk_miembros_club FOREIGN KEY (id_club) REFERENCES clubes (id) ON UPDATE CASCADE ON DELETE CASCADE', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- actividad
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'actividad' AND CONSTRAINT_NAME = 'fk_actividad_habilidad') = 0,
  'ALTER TABLE actividad ADD CONSTRAINT fk_actividad_habilidad FOREIGN KEY (id_habilidad_desarrollada) REFERENCES habilidades (id) ON UPDATE CASCADE ON DELETE RESTRICT', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'actividad' AND CONSTRAINT_NAME = 'fk_actividad_tipo') = 0,
  'ALTER TABLE actividad ADD CONSTRAINT fk_actividad_tipo FOREIGN KEY (id_tipo_actividad) REFERENCES tipo_actividad (id) ON UPDATE CASCADE ON DELETE RESTRICT', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'actividad' AND CONSTRAINT_NAME = 'fk_actividad_club') = 0,
  'ALTER TABLE actividad ADD CONSTRAINT fk_actividad_club FOREIGN KEY (id_club) REFERENCES clubes (id) ON UPDATE CASCADE ON DELETE CASCADE', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'actividad' AND CONSTRAINT_NAME = 'fk_actividad_idioma') = 0,
  'ALTER TABLE actividad ADD CONSTRAINT fk_actividad_idioma FOREIGN KEY (id_idioma) REFERENCES idioma (id) ON UPDATE CASCADE ON DELETE RESTRICT', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- evidencia
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'evidencia' AND CONSTRAINT_NAME = 'fk_evidencia_actividad') = 0,
  'ALTER TABLE evidencia ADD CONSTRAINT fk_evidencia_actividad FOREIGN KEY (id_actividad) REFERENCES actividad (id) ON UPDATE CASCADE ON DELETE CASCADE', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- incidencias
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'incidencias' AND CONSTRAINT_NAME = 'fk_incidencias_actividad') = 0,
  'ALTER TABLE incidencias ADD CONSTRAINT fk_incidencias_actividad FOREIGN KEY (id_actividad) REFERENCES actividad (id) ON UPDATE CASCADE ON DELETE CASCADE', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- evaluacion_miembro
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'evaluacion_miembro' AND CONSTRAINT_NAME = 'fk_evaluacion_miembro') = 0,
  'ALTER TABLE evaluacion_miembro ADD CONSTRAINT fk_evaluacion_miembro FOREIGN KEY (id_miembro) REFERENCES miembros_club (id) ON UPDATE CASCADE ON DELETE CASCADE', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'evaluacion_miembro' AND CONSTRAINT_NAME = 'fk_evaluacion_actividad') = 0,
  'ALTER TABLE evaluacion_miembro ADD CONSTRAINT fk_evaluacion_actividad FOREIGN KEY (id_actividad) REFERENCES actividad (id) ON UPDATE CASCADE ON DELETE CASCADE', 'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Verificación: debería listar 20 llaves foráneas
SELECT TABLE_NAME, CONSTRAINT_NAME, REFERENCED_TABLE_NAME
FROM information_schema.REFERENTIAL_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = DATABASE()
ORDER BY TABLE_NAME;
