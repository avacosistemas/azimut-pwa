export const PREFIX_DOMAIN_API = 'https://api.produccion.com/';
export const PREFIX_DOMAIN_WEB = 'https://www.produccion.com/';
export const PREFIX_STATS_API = PREFIX_DOMAIN_API + 'estadisticas/';

export const environment = {
    version: '1.0.54',
    production: true,
    security: true,
    dummyServices: false,
    hmr: false,
    appId: 'azimut_app',

    apiBaseUrl: PREFIX_DOMAIN_API,
    siteInstitucionalUrl: PREFIX_DOMAIN_WEB,
    autocompleteWaitingTime: 700,

    auth: {
        signIn: PREFIX_DOMAIN_API + 'User/login',
        signOut: PREFIX_DOMAIN_API + 'user/logout',
        refreshToken: PREFIX_DOMAIN_API + 'Auth/refresh',
        forgotPassword: PREFIX_DOMAIN_API + 'auth/forgot-password',
        resetPassword: PREFIX_DOMAIN_API + 'auth/reset-password',
        changePassword: null,
        signUp: PREFIX_DOMAIN_API + 'auth/sign-up'
    },
};

