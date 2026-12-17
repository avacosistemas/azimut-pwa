import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { I18nService, TranslatePipe } from '@fwk/core';
import {
    EstadoObservacion,
    ObservacionImagen,
    ObservacionItem,
    PrioridadObservacion,
} from '../../models/cargar_visita.model';
import { FotoLightboxDialogComponent } from '../foto-manager/foto-lightbox-dialog/foto-lightbox-dialog.component';

export type FiltroObservacion = 'TODAS' | 'PREVIAS' | 'NUEVAS';

@Component({
    selector: 'app-observaciones-list',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
        MatDialogModule,
        TranslatePipe,
    ],
    templateUrl: './observaciones-list.component.html',
})
export class ObservacionesListComponent {
    private _dialog = inject(MatDialog);
    private _i18n = inject(I18nService);

    @Input() observaciones: ObservacionItem[] = [];
    @Input() loading = false;
    @Input() ultimaUbicacionTexto: string | null = null;

    @Output() agregar = new EventEmitter<void>();
    @Output() editarPrevia = new EventEmitter<ObservacionItem>();
    @Output() editarNueva = new EventEmitter<ObservacionItem>();
    @Output() eliminarNueva = new EventEmitter<ObservacionItem>();

    filtro: FiltroObservacion = 'TODAS';

    abrirLightbox(imagenes: ObservacionImagen[], index: number): void {
        if (!imagenes || imagenes.length === 0) {
            return;
        }
        this._dialog.open(FotoLightboxDialogComponent, {
            width: '96vw',
            maxWidth: '1100px',
            panelClass: ['control-mat-dialog', 'fullscreen-mobile-dialog'],
            data: {
                imagenes,
                initialIndex: index,
                allowEdit: false,
            },
        });
    }

    get observacionesFiltradas(): ObservacionItem[] {
        if (this.filtro === 'PREVIAS') {
            return this.observaciones.filter(o => !o.esNueva);
        }
        if (this.filtro === 'NUEVAS') {
            return this.observaciones.filter(o => o.esNueva);
        }
        return this.observaciones;
    }

    get cantidadPrevias(): number {
        return this.observaciones.filter(o => !o.esNueva).length;
    }

    get cantidadNuevas(): number {
        return this.observaciones.filter(o => o.esNueva).length;
    }

    getPrioridadClass(prioridad: PrioridadObservacion): string {
        switch (prioridad) {
            case 'ALTA':
                return 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30';
            case 'MEDIA':
                return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30';
            default:
                return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
        }
    }

    getPrioridadDotClass(prioridad: PrioridadObservacion): string {
        switch (prioridad) {
            case 'ALTA':
                return 'bg-red-500';
            case 'MEDIA':
                return 'bg-amber-500';
            default:
                return 'bg-emerald-500';
        }
    }

    getPrioridadLabel(prioridad: PrioridadObservacion): string {
        const keyMap: Record<PrioridadObservacion, string> = {
            ALTA: 'cv_prioridad_alta',
            MEDIA: 'cv_prioridad_media',
            BAJA: 'cv_prioridad_baja',
        };
        return this._i18n.translate(keyMap[prioridad] ?? 'cv_prioridad_baja', 'cargar_visita');
    }

    getEstadoLabel(estado: EstadoObservacion): string {
        const keyMap: Record<EstadoObservacion, string> = {
            ABIERTA: 'cv_estado_abierta',
            OBSERVADA: 'cv_estado_observada',
            EN_CORRECCION: 'cv_estado_en_correccion',
            CONFORME: 'cv_estado_conforme',
            RESUELTA: 'cv_estado_resuelta',
            CERRADA: 'cv_estado_cerrada',
        };
        return this._i18n.translate(keyMap[estado] ?? estado, 'cargar_visita');
    }

    getEstadoClass(estado: EstadoObservacion): string {
        switch (estado) {
            case 'RESUELTA':
            case 'CONFORME':
            case 'CERRADA':
                return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
            case 'EN_CORRECCION':
                return 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30';
            default:
                return 'bg-hover text-default border';
        }
    }
}
