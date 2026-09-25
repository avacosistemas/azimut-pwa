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
        showButton: true,
    },
    routing: {
        redirectOnLogout: '/sign-in',
        defaultRedirect: null,
        welcomeDashboard: true,
    },
    colors: {
        primary: '#EF7D0A',
        accent: '#EF7D0A',
        warn: '#dc2626',
        bg: {
            default: '#f1f5f9',
            card: '#ffffff',
            dialog: '#ffffff',
            hover: 'rgba(148, 163, 184, 0.12)',
        },
        text: {
            default: '#1e293b',
            secondary: '#64748b',
            hint: '#94a3b8',
            disabled: '#94a3b8',
        },
        border: '#e2e8f0',
        divider: '#e2e8f0',
        icon: '#64748b',
        dark: {
            bg: {
                default: '#18181b',
                card: '#27272a',
                dialog: '#27272a',
                hover: 'rgba(255, 255, 255, 0.05)',
            },
            text: {
                default: '#ffffff',
                secondary: '#94a3b8',
                hint: '#64748b',
                disabled: '#475569',
            },
            border: '#f1f5f9',
            divider: '#f1f5f9',
            icon: '#94a3b8',
        },
    },
    customRoutes: [

        { path: 'welcome', loadChildren: () => import('app/modules/welcome/welcome.routes') }

    ],
    autocompleteWaitingTime: 700,
};
