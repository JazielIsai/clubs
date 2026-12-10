export const isAdminUser = (user) => !!user && user.rol_user === 'Administrador' && user.id_club == null;
export const isClubUser = (user) => !!user && user.id_club != null;

/** Ruta de inicio según el tipo de usuario. */
export const getHomePath = (user) => {
    if (isAdminUser(user)) return '/admin';
    if (isClubUser(user)) return '/club';
    return '/auth';
}
