-- Migración necesaria para guardar contraseñas con password_hash() (60+ caracteres).
-- La columna original era VARCHAR(50) y truncaba el hash, por lo que los usuarios
-- creados desde la app no podían iniciar sesión.
--
-- Ejecutar una vez en cada base de datos (desarrollo: clubs_itesi, producción: u400281830_clubs).
-- Las contraseñas existentes en texto plano se convierten a hash automáticamente
-- la próxima vez que cada usuario inicia sesión.

ALTER TABLE usuarios MODIFY `contraseña` VARCHAR(255) NOT NULL;
