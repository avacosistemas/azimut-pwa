import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { I18nService, TranslatePipe } from '@fwk/core';
import {
    ComboItem,
    EstadoObservacion,
    ObservacionImagen,
    ObservacionItem,
    PrioridadObservacion,
} from '../../models/cargar_visita.model';
import { FotoLightboxDialogComponent } from '../foto-manager/foto-lightbox-dialog/foto-lightbox-dialog.component';

export type FiltroObservacion = 'TODAS' | 'ACTIVAS' | 'NUEVAS';

const ESTADOS_INACTIVOS: ReadonlySet<EstadoObservacion> = new Set([
    'RESUELTA',
    'CONFORME',
    'CERRADA',
]);

@Component({
    selector: 'app-observaciones-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatSelectModule,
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
    @Input() pisos: ComboItem[] = [];
    @Input() rubrosSectores: ComboItem[] = [];
    @Input() locales: ComboItem[] = [];
    @Input() loading = false;
    @Input() ultimaUbicacionTexto: string | null = null;

    @Output() agregar = new EventEmitter<void>();
    @Output() editarPrevia = new EventEmitter<ObservacionItem>();
    @Output() editarNueva = new EventEmitter<ObservacionItem>();
    @Output() eliminarNueva = new EventEmitter<ObservacionItem>();

    filtro: FiltroObservacion = 'TODAS';
    filtroRubroId: number | null = null;
    filtroPisoId: number | null = null;
    filtroLocalId: number | null = null;
    filtroTexto = '';
    mostrarFiltrosAvanzados = false;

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

    private esActiva(obs: ObservacionItem): boolean {
        return !ESTADOS_INACTIVOS.has(obs.estado);
    }

    get pisosDisponibles(): ComboItem[] {
        return this.mergeCombos(this.pisos, this.observaciones.map(o => o.piso));
    }

    get rubrosDisponibles(): ComboItem[] {
        return this.mergeCombos(this.rubrosSectores, this.observaciones.map(o => o.rubroSector));
    }

    get localesDisponibles(): ComboItem[] {
        return this.mergeCombos(this.locales, this.observaciones.map(o => o.local));
    }

    private mergeCombos(base: ComboItem[], extra: (ComboItem | undefined)[]): ComboItem[] {
        const map = new Map<number, ComboItem>();
        for (const item of base ?? []) {
            if (item && item.id != null) {
                map.set(item.id, item);
            }
        }
        for (const item of extra ?? []) {
            if (item && item.id != null && !map.has(item.id)) {
                map.set(item.id, item);
            }
        }
        return Array.from(map.values());
    }

    get observacionesFiltradas(): ObservacionItem[] {
        const term = this.filtroTexto.trim().toLowerCase();

        return this.observaciones.filter(o => {
            if (this.filtro === 'ACTIVAS' && !this.esActiva(o)) {
                return false;
            }
            if (this.filtro === 'NUEVAS' && !o.esNueva) {
                return false;
            }
            if (this.filtroRubroId !== null && o.rubroSector?.id !== this.filtroRubroId) {
                return false;
            }
            if (this.filtroPisoId !== null && o.piso?.id !== this.filtroPisoId) {
                return false;
            }
            if (this.filtroLocalId !== null && o.local?.id !== this.filtroLocalId) {
                return false;
            }
            if (term) {
                const haystack = [
                    o.texto,
                    o.codigo,
                    o.piso?.nombre,
                    o.local?.nombre,
                    o.rubroSector?.nombre,
                    o.comentario,
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                if (!haystack.includes(term)) {
                    return false;
                }
            }
            return true;
        });
    }

    get cantidadActivas(): number {
        return this.observaciones.filter(o => this.esActiva(o)).length;
    }

    get cantidadNuevas(): number {
        return this.observaciones.filter(o => o.esNueva).length;
    }

    get cantidadFiltrosOcultosActivos(): number {
        let count = 0;
        if (this.filtroPisoId !== null) count++;
        if (this.filtroLocalId !== null) count++;
        if (this.filtroTexto.trim().length > 0) count++;
        return count;
    }

    get pisoSeleccionadoNombre(): string | null {
        if (this.filtroPisoId === null) return null;
        return this.pisosDisponibles.find(p => p.id === this.filtroPisoId)?.nombre ?? null;
    }

    get localSeleccionadoNombre(): string | null {
        if (this.filtroLocalId === null) return null;
        return this.localesDisponibles.find(l => l.id === this.filtroLocalId)?.nombre ?? null;
    }

    get rubroSeleccionadoNombre(): string | null {
        if (this.filtroRubroId === null) return null;
        return this.rubrosDisponibles.find(r => r.id === this.filtroRubroId)?.nombre ?? null;
    }

    get hayFiltrosActivos(): boolean {
        return (
            this.filtro !== 'TODAS' ||
            this.filtroRubroId !== null ||
            this.filtroPisoId !== null ||
            this.filtroLocalId !== null ||
            this.filtroTexto.trim().length > 0
        );
    }

    limpiarFiltros(): void {
        this.filtro = 'TODAS';
        this.filtroRubroId = null;
        this.filtroPisoId = null;
        this.filtroLocalId = null;
        this.filtroTexto = '';
    }

    trackByObsId(_index: number, obs: ObservacionItem): number | string {
        return obs.id;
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
