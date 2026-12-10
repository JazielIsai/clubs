-- =====================================================================
--  Datos de ejemplo para desarrollo (NO usar en producción)
-- =====================================================================
--  Ejecutar después de clubs_itesi.sql sobre una base recién creada.
--
--  Usuarios de prueba:
--    oscar@gmail.com    / 12345678  -> Administrador
--    mariana@gmail.com  / 123456    -> Presidente del club Ajedrez
--    isai@gmail.com     / 123456    -> Consultor del club Astrología
-- =====================================================================

SET NAMES utf8mb4;

INSERT INTO clubes (name, objetivo, estatus, id_plantel, id_especialidad, id_categoria_club)
VALUES ('Ajedrez', 'Jugar y ganar para la representación del itesi', 'activo', 1, 1, 3),
       ('Astrología', 'Estudiar y aprender acerca de los astros y demás en el itesi', 'activo', 1, 5, 1),
       ('Robotonicos', 'Realización de robots y maquinas para la automatización en la industria', 'activo', 1, 2, 1);

INSERT INTO usuarios (nombre, correo, contraseña, id_rol, id_club)
VALUES ('Oscar', 'oscar@gmail.com', '$2y$10$AqXi3WHlPO.QNaPwo0V6De3Pz0lPKf.5/Rc3enH2eTtJiN7A13Ur.', 1, NULL),
       ('Mariana', 'mariana@gmail.com', '$2y$10$Y66aJJyGSPNgaSJynUGJJuMbZWllSaowu2Q5eXwgjK43VQ7E6T7EO', 2, 1),
       ('Jaziel', 'isai@gmail.com', '$2y$10$Y66aJJyGSPNgaSJynUGJJuMbZWllSaowu2Q5eXwgjK43VQ7E6T7EO', 3, 2);

-- id_rol_member_club: 1 Presidente, 2 Secretario, 3 Tesorero, 5 Miembro
INSERT INTO miembros_club (no_control, nombre, apellido_paterno, apellido_materno, sexo, correo,
                           telefono, rango, semestre, id_especialidad, id_rol_member_club, id_club)
VALUES ('LIS190012', 'Hiram Isai', 'Vera', 'Garrido', 'Masculino', 'hiram@gmail.com', '432212345', 'ninguno', '3', 2, 1, 2),
       ('LIS190212', 'Zaret Zabdiel', 'Vera', 'Garrido', 'Masculino', 'zaret@gmail.com', '432212345', 'ninguno', '5', 2, 2, 2),
       ('LIS204312', 'Gonzalo', 'Gonzalez', 'Galvan', 'Masculino', 'gonza@gmail.com', '4621314321', 'ninguno', '5', 1, 2, 3),
       ('LIS202113', 'Janet', 'Rivera', 'Torres', 'Femenino', 'janet@gmail.com', '4321234321', 'ninguno', '5', 1, 3, 3),
       ('LIS180315', 'Marion Michelle', 'Garcia', 'Barron', 'Femenino', 'michelle@gmail.com', '4621314321', 'ninguno', '9', 2, 5, 1),
       ('LIS180617', 'Carla Mariana', 'Martinez', 'Garcia', 'Femenino', 'mariana@gmail.com', '4321234321', 'ninguno', '9', 4, 5, 1);

INSERT INTO actividad (nombre, modalidad, objetivo_desarrollo_s, atributo_egreso, calificacion_valor,
                       tipo_evidencia, responsable, observaciones, estatus, modelo, dominio,
                       id_habilidad_desarrollada, id_tipo_actividad, id_club, id_idioma)
VALUES ('Exponer sobre porque jugar ajedrez', 'Virtual', 'Desarrollar', 'Ninguno', 10, 'Fotos', 'Javier',
        'Ninguna', 'Programada', 'NINGUNO', 'Privado', 3, 1, 1, 1),
       ('Exponer sobre que es la astrologia', 'Presencial', 'Desarrollar la correcta comunicación, ser concreto, etc.',
        'Ninguno', 20, 'Video', 'Fernando', 'Ninguna', 'Programada', 'NINGUNO', 'Público', 2, 1, 2, 1);
