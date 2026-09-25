import { WelcomeSection, WelcomeShortcut } from './welcome.types';

export const WELCOME_SHORTCUTS: WelcomeShortcut[] = [
    {
        title: 'welcome_shortcut_cuenta_title',
        subtitle: 'welcome_shortcut_cuenta_subtitle',
        icon: 'heroicons_outline:lock-closed',
        route: '/change-password',
        color: 'primary'
    },
    {
        title: 'welcome_shortcut_sesion_title',
        subtitle: 'welcome_shortcut_sesion_subtitle',
        icon: 'heroicons_outline:arrow-right-on-rectangle',
        route: '/sign-out',
        color: 'primary'
    }
];

export const WELCOME_DATA: WelcomeSection[] = [
    {
        title: 'welcome_sec_cuenta_title',
        subtitle: 'welcome_sec_cuenta_subtitle',
        icon: 'heroicons_outline:user-circle',
        items: [
            {
                title: 'welcome_card_password_title',
                description: 'welcome_card_password_desc',
                icon: 'heroicons_outline:lock-closed',
                route: '/change-password',
                color: 'primary'
            },
            {
                title: 'welcome_card_logout_title',
                description: 'welcome_card_logout_desc',
                icon: 'heroicons_outline:arrow-right-on-rectangle',
                route: '/sign-out',
                color: 'rose'
            }
        ]
    }
];
