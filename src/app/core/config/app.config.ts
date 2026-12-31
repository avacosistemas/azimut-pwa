import { Route } from '@angular/router';
import { FwkConfig, AppColors } from '@fwk/core';
// import { CustomTopNavigationComponent } from 'app/core/components/custom/top-navigation/custom-top-navigation.component';
// import { CustomTopbarComponent } from 'app/core/components/custom/topbar/custom-topbar.component';
// import { CustomUserMenuComponent } from 'app/core/components/custom/user-menu/custom-user-menu.component';
// import { CustomMainFooterComponent } from 'app/core/components/custom/main-footer/custom-main-footer.component';
// import { CustomAuthFooterComponent } from 'app/core/components/custom/auth-footer/custom-auth-footer.component';

export { AppColors };

export const APP_CONFIG: {
    brand: NonNullable<FwkConfig['brand']>;
    welcome: NonNullable<FwkConfig['welcome']>;
    sidebar: NonNullable<FwkConfig['sidebar']>;
    search: NonNullable<FwkConfig['search']>;
    routing: NonNullable<FwkConfig['routing']>;
    colors: AppColors;
    customRoutes: Route[];
    autocompleteWaitingTime: number;
    customTopbarComponent?: FwkConfig['customTopbarComponent'];
    customUserMenuComponent?: FwkConfig['customUserMenuComponent'];
    customMainFooterComponent?: FwkConfig['customMainFooterComponent'];
    customAuthFormFooterComponent?: FwkConfig['customAuthFormFooterComponent'];
    auth?: FwkConfig['auth'];
    customNavigationItems?: FwkConfig['customNavigationItems'];
    navigationItems?: FwkConfig['navigationItems'];
} = {
    brand: {
        name: 'AZIMUT',
        logo: {
            auth: 'assets/images/logo/logo-azimut-md.svg',
            sidebar: 'assets/images/logo/logo-azimut-sm.svg',
        },
        isologo: 'assets/images/logo/logo-azimut-sm.svg',
        style: {
            auth: {
                showName: false,
                containerClass: 'justify-start',
                imgClass: 'h-12 w-32',
                nameClass: 'text-xl font-bold',
            },
            sidebar: {
                showName: false,
                containerClass: 'w-16',
                imgClass: 'h-10',
                nameClass: 'text-xl font-bold',
            },
        },
    },
    welcome: {
        titleLine1: 'Administrador de',
        titleLine2: 'Contenidos',
        signInSubtitle: null,
        showInMenu: true,
    },
    sidebar: {
        opened: true,
        collapseIcon: true,
        // customTopComponent: CustomTopNavigationComponent,
    },
    // customTopbarComponent: CustomTopbarComponent,
    // customUserMenuComponent: CustomUserMenuComponent,
    // customMainFooterComponent: CustomMainFooterComponent,
    // customAuthFormFooterComponent: CustomAuthFooterComponent,
    auth: {
        sideBackground: {
            imageUrl: '/assets/images/background.jpg',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            overlayOpacity: 0.60,
            subtitleColor: 'rgba(255, 255, 255, 0.85)'
        },
        links: {
            forgotPassword: {
                show: true,
                url: '/forgot-password',
                isExternal: false
            }
            // signUp: {
            //     show: true,
            //     url: '/register',
            //     isExternal: false
            // }
        }
    },
    search: {
        showButton: false,
    },
    routing: {
        redirectOnLogout: '/sign-in',
        defaultRedirect: null,
        welcomeDashboard: true,
    },
    colors: {
        primary: '#ef7d00',
        accent: '#ef7d00',
        warn: '#dc2626',
        bg: {
            default: '#f1f5f9',
            card: '#ffffff',
            dialog: '#ffffff',
            hover: 'rgba(0, 0, 0, 0.05)',
        },
        text: {
            default: '#000000',
            secondary: '#404040',
            hint: '#737373',
            disabled: '#a3a3a3',
        },
        border: '#e5e5e5',
        divider: '#e5e5e5',
        icon: '#000000',
        dark: {
            bg: {
                default: '#0e0e0e',
                card: '#161616',
                dialog: '#161616',
                hover: 'rgba(255, 255, 255, 0.08)',
            },
            text: {
                default: '#ffffff',
                secondary: '#a3a3a3',
                hint: '#737373',
                disabled: '#525252',
            },
            border: '#262626',
            divider: '#262626',
            icon: '#a3a3a3',
        },
    },
    customRoutes: [

        { path: 'welcome', loadChildren: () => import('app/modules/welcome/welcome.routes') }

    ],
    autocompleteWaitingTime: 700,
};
