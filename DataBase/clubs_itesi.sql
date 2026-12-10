-- =====================================================================
--  Sistema de Clubs ITESI - Instalación desde cero
-- =====================================================================
--  Crea todas las tablas con su estructura final, llaves foráneas y
--  catálogos iniciales. Para una base que YA tiene datos usa
--  migracion_llaves_foraneas.sql en lugar de este archivo.
--
--  Uso (la base debe existir y estar vacía):
--     mysql -u USUARIO -p NOMBRE_BD < clubs_itesi.sql
--  Desarrollo: clubs_itesi · Producción: u400281830_clubs
--  (el nombre que use la app se configura en Services/config/configuration.ini)
--
--  Datos de ejemplo (clubs, miembros, usuarios de prueba): datos_demo.sql
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------
--  Catálogos
-- ---------------------------------------------------------------------

CREATE TABLE roles (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE especialidad_club (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE categoria_club (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE plantel (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- (el nombre "especialidad_miebro" se conserva porque la app lo usa así)
CREATE TABLE especialidad_miebro (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE rol_miembro_club (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE habilidades (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE tipo_actividad (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE idioma (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  idioma VARCHAR(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------
--  Clubs
-- ---------------------------------------------------------------------

CREATE TABLE clubes (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  objetivo TEXT NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  estatus VARCHAR(50) NOT NULL,
  id_plantel INT NOT NULL,
  id_especialidad INT NOT NULL,
  id_categoria_club INT NOT NULL,
  CONSTRAINT fk_clubes_plantel FOREIGN KEY (id_plantel) REFERENCES plantel (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_clubes_especialidad FOREIGN KEY (id_especialidad) REFERENCES especialidad_club (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_clubes_categoria FOREIGN KEY (id_categoria_club) REFERENCES categoria_club (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE logo_clubs (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre TEXT NOT NULL,
  ruta TEXT NOT NULL,
  id_club INT NOT NULL,
  CONSTRAINT fk_logo_club FOREIGN KEY (id_club) REFERENCES clubes (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE archivos_plan_anual_club (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre TEXT NOT NULL,
  ruta TEXT NOT NULL,
  id_club INT NOT NULL,
  CONSTRAINT fk_plan_anual_club FOREIGN KEY (id_club) REFERENCES clubes (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE archivos_acta_constitutiva_club (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre TEXT NOT NULL,
  ruta TEXT NOT NULL,
  id_club INT NOT NULL,
  CONSTRAINT fk_acta_club FOREIGN KEY (id_club) REFERENCES clubes (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------
--  Usuarios del sistema
-- ---------------------------------------------------------------------

CREATE TABLE usuarios (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  correo VARCHAR(100) NOT NULL,
  contraseña VARCHAR(255) NOT NULL,          -- hash de password_hash()
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_club INT NULL,                          -- NULL = administrador / sin club
  id_rol INT NOT NULL,
  CONSTRAINT uq_usuarios_correo UNIQUE (correo),
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (id_rol) REFERENCES roles (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  -- si se borra el club, el usuario se conserva sin club
  CONSTRAINT fk_usuarios_club FOREIGN KEY (id_club) REFERENCES clubes (id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE foto_usuario (
  id_foto INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre TEXT DEFAULT NULL,
  ruta TEXT DEFAULT NULL,
  id_user INT NOT NULL,
  CONSTRAINT fk_foto_usuario FOREIGN KEY (id_user) REFERENCES usuarios (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------
--  Miembros de los clubs
-- ---------------------------------------------------------------------

CREATE TABLE miembros_club (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  no_control VARCHAR(50),
  nombre VARCHAR(50) NOT NULL,
  apellido_paterno VARCHAR(50),
  apellido_materno VARCHAR(50),
  sexo VARCHAR(50),
  correo VARCHAR(100) NOT NULL,
  telefono VARCHAR(50),
  rango VARCHAR(50),
  semestre VARCHAR(50),
  id_especialidad INT NULL,
  id_rol_member_club INT NOT NULL,
  id_club INT NOT NULL,
  CONSTRAINT fk_miembros_especialidad FOREIGN KEY (id_especialidad) REFERENCES especialidad_miebro (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_miembros_rol FOREIGN KEY (id_rol_member_club) REFERENCES rol_miembro_club (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_miembros_club FOREIGN KEY (id_club) REFERENCES clubes (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------
--  Actividades y todo lo que depende de ellas
-- ---------------------------------------------------------------------

CREATE TABLE actividad (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  modalidad VARCHAR(50) NOT NULL,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  objetivo_desarrollo_s TEXT,
  atributo_egreso VARCHAR(250),
  calificacion_valor INT NOT NULL,
  tipo_evidencia VARCHAR(50) NOT NULL,
  responsable VARCHAR(50) NOT NULL,
  observaciones TEXT,
  estatus VARCHAR(20) NOT NULL,              -- Programada | Reagendada | Realizada | Cancelada
  modelo VARCHAR(20),
  dominio VARCHAR(20) NOT NULL,              -- Público | Privado
  id_habilidad_desarrollada INT NOT NULL,
  id_tipo_actividad INT NOT NULL,
  id_club INT NOT NULL,
  id_idioma INT NOT NULL,
  CONSTRAINT fk_actividad_habilidad FOREIGN KEY (id_habilidad_desarrollada) REFERENCES habilidades (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_actividad_tipo FOREIGN KEY (id_tipo_actividad) REFERENCES tipo_actividad (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_actividad_club FOREIGN KEY (id_club) REFERENCES clubes (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_actividad_idioma FOREIGN KEY (id_idioma) REFERENCES idioma (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE evidencia (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  descripcion TEXT,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ruta VARCHAR(200) NOT NULL,
  id_actividad INT NOT NULL,
  CONSTRAINT fk_evidencia_actividad FOREIGN KEY (id_actividad) REFERENCES actividad (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE incidencias (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  motivo VARCHAR(250) NOT NULL,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_actividad INT NOT NULL,
  CONSTRAINT fk_incidencias_actividad FOREIGN KEY (id_actividad) REFERENCES actividad (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE evaluacion_miembro (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  observaciones TEXT,
  hab_desarrollada VARCHAR(50),
  competencia_conocer VARCHAR(50),
  calificacion VARCHAR(50),
  id_miembro INT,
  id_actividad INT NOT NULL,
  CONSTRAINT uq_evaluacion_miembro UNIQUE (id_actividad, id_miembro),
  CONSTRAINT fk_evaluacion_miembro FOREIGN KEY (id_miembro) REFERENCES miembros_club (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_evaluacion_actividad FOREIGN KEY (id_actividad) REFERENCES actividad (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
--  Datos de catálogos
-- ---------------------------------------------------------------------

INSERT INTO roles (nombre)
VALUES ('Administrador'), ('Presidente'), ('Consultor'), ('Asesor');

INSERT INTO especialidad_club (nombre)
VALUES ('Tecnm'), ('Robotica'), ('Astronomia'), ('Girl Up'), ('Astrología');

INSERT INTO categoria_club (nombre)
VALUES ('Ciencia y Tecnología'), ('Desarrollo Humano'), ('Deporte'), ('Arte'), ('Cultura');

INSERT INTO plantel (nombre)
VALUES ('IRAPUATO'), ('CUERAMARO'), ('SAN FELIPE'), ('SAN JOSE ITURBIDE'), ('SAN LUIS DE LA PAZ'), ('TARIMORO');

INSERT INTO habilidades (nombre)
VALUES ('Lider'), ('Comunicación'), ('Trabajo en Equipo');

INSERT INTO tipo_actividad (nombre)
VALUES ('Conferencia'), ('Curso'), ('Taller'), ('Panel'), ('Concurso'), ('Convocatoria'), ('Campaña');

INSERT INTO idioma (idioma)
VALUES ('Español'), ('Inglés'), ('Francés');

INSERT INTO rol_miembro_club (nombre)
VALUES ('Presidente'), ('Secretario'), ('Tesorero'), ('Vocal'), ('Miembro'),
       ('Asistente'), ('Asesor Interno'), ('Asesor Externo');

INSERT INTO especialidad_miebro (nombre)
VALUES
     ('LICENCIATURA EN INFORMÁTICA'),
     ('INGENIERÍA EN SISTEMAS COMPUTACIONALES'),
     ('INGENIERÍA ELECTROMECÁNICA'),
     ('INGENIERÍA ELECTRÓNICA'),
     ('INGENIERÍA INDUSTRIAL'),
     ('INGENIERÍA BIOQUÍMICA'),
     ('INGENIERÍA EN MATERIALES'),
     ('INGENIERÍA MECATRÓNICA'),
     ('LICENCIATURA EN BIOLOGÍA'),
     ('INGENIERÍA EN GESTIÓN EMPRESARIAL'),
     ('INGENIERÍA EN LOGÍSTICA'),
     ('INGENIERÍA EN SISTEMAS AUTOMOTRICES'),
     ('MAESTRIA EN INGENIERIA INDUSTRIAL'),
     ('MAESTRIA EN INGENIERIA ELECTRICA'),
     ('MAESTRÍA EN INGENIERÍA ELECTRÓNICA'),
     ('INGENIERÍA FORESTAL'),
     ('INGENIERÍA EN INNOVACIÓN AGRICOLA SUSTENTABLE'),
     ('INGENIERÍA EN AERONÁUTICA'),
     ('INGENIERÍA QUÍMICA'),
     ('INGENIERIA EN INFORMÁTICA'),
     ('MAESTRIA EN TECNOLOGIAS DE INFORMACION'),
     ('DEPARTAMENTO DE IDIOMAS'),
     ('DEPARTAMENTO DE EXTRACURRICULARES'),
     ('ESPECIALIDAD EN SISTEMAS MICROELECTROMECANICOS'),
     ('INGENIERÍA AMBIENTAL');

-- ---------------------------------------------------------------------
--  Primer administrador
-- ---------------------------------------------------------------------
--  La app necesita al menos un administrador para entrar. Genera el hash de
--  la contraseña con PHP y sustitúyelo abajo antes de ejecutar:
--     php -r 'echo password_hash("TU_CONTRASEÑA", PASSWORD_DEFAULT), "\n";'
--
-- INSERT INTO usuarios (nombre, correo, contraseña, id_rol, id_club)
-- VALUES ('Administrador', 'admin@itesi.edu.mx', 'PEGA_AQUI_EL_HASH', 1, NULL);
