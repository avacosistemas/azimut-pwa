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
    welcome_banner_subtitle: 'Te damos la bienvenida al sistema. Desde aquí podrás acceder a tus herramientas y gestionar tu cuenta de forma simple.',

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
