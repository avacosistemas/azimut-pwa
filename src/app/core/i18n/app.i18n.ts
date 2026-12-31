import { I18n } from '@fwk/core';

/**
 * Application-level i18n dictionary.
 * Add your app-specific translations here.
 * FWK global translations are already registered via fwk.i18n.ts.
 */
export const APP_I18N_DEF: I18n = {
  name: 'app',
  lang: 'es',
  words: {
    app_name: 'AZIMUT APP',
    welcome_title: '¡Bienvenido!',
    welcome_subtitle: 'Portal de inicio',

    // Welcome Module - Greetings & Banner
    welcome_greeting_morning: '¡Buenos días',
    welcome_greeting_afternoon: '¡Buenas tardes',
    welcome_greeting_night: '¡Buenas noches',
    welcome_role_admin: 'Administrador',
    welcome_role_user: 'Usuario',
    welcome_banner_subtitle: 'Seleccioná una obra para iniciar una visita técnica y registrar observaciones.',

    // Welcome Module - Obras
    welcome_obras_titulo: 'Obras disponibles',
    welcome_obras_subtitulo: 'Tocá una obra para iniciar la visita técnica.',
    welcome_obras_cargando: 'Cargando obras disponibles...',
    welcome_obras_vacio_titulo: 'No tenés obras asignadas por el momento.',
    welcome_obras_vacio_subtitulo: 'Consultá con el administrador si necesitás acceso a una obra.',
    welcome_obras_ultima_visita: 'Última visita',
    welcome_obras_sin_registros: 'Sin registros',
    welcome_obras_iniciar_visita: 'Iniciar visita',

    // Welcome Module - Shortcuts
    welcome_shortcut_cuenta_title: 'Mi Cuenta',
    welcome_shortcut_cuenta_subtitle: 'Contraseña',
    welcome_shortcut_sesion_title: 'Sesión',
    welcome_shortcut_sesion_subtitle: 'Salir',

    // Welcome Module - Section: Mi Cuenta
    welcome_sec_cuenta_title: 'Mi Cuenta',
    welcome_sec_cuenta_subtitle: 'Opciones de cuenta y gestión de sesión',
    welcome_card_password_title: 'Cambiar Contraseña',
    welcome_card_password_desc: 'Actualiza tu clave de acceso al sistema periódicamente.',
    welcome_card_logout_title: 'Cerrar Sesión',
    welcome_card_logout_desc: 'Finaliza tu sesión actual de forma segura.',
  },
};
