import { PageComponentDef } from '@fwk/core';
import { CargarVisitaComponent } from './components/cargar-visita/cargar-visita.component';
import { CARGAR_VISITA_I18N_DEF } from './i18n/cargar_visita.i18n';
import { CARGAR_VISITA_NAV_DEF } from './navigation/cargar_visita.nav';
import { CARGAR_VISITA_SECURITY_DEF } from './security/cargar_visita.security';

export const CARGAR_VISITA_DEF: PageComponentDef = {
    name: 'CARGAR_VISITA',
    component: CargarVisitaComponent,
    i18n: CARGAR_VISITA_I18N_DEF,
    navigation: CARGAR_VISITA_NAV_DEF,
    security: CARGAR_VISITA_SECURITY_DEF,
    subtitleKey: 'cargar_visita_subtitle',
};
