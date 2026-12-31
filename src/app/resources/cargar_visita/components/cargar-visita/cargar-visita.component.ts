import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { forkJoin, tap, catchError, EMPTY } from 'rxjs';
import {
    ActionDef,
    AuthService,
    CustomPageComponent,
    DialogService,
    I18nService,
    NotificationService,
    PageComponentWrapperComponent,
} from '@fwk/core';
import { CargarVisitaService } from '../../service/cargar_visita.service';
import {
    ComboItem,
    FinalizarVisitaPayload,
    ObraItem,
    ObservacionItem,
    UltimaUbicacion,
    VisitaActiva,
} from '../../models/cargar_visita.model';
import {
    ObraOrderBy,
    ObraSearchPanelComponent,
    ObraViewMode,
} from '../obra-search-panel/obra-search-panel.component';
import { ObraListComponent } from '../obra-list/obra-list.component';
import { VisitaHeaderComponent } from '../visita-header/visita-header.component';
import { VisitaCabeceraCardComponent } from '../visita-cabecera-card/visita-cabecera-card.component';
import { ObservacionesListComponent } from '../observaciones-list/observaciones-list.component';
import {
    ObservacionNuevaDialogComponent,
    ObservacionNuevaDialogResult,
} from '../observacion-nueva-dialog/observacion-nueva-dialog.component';
import {
    ObservacionEditarDialogComponent,
    ObservacionEditarDialogResult,
} from '../observacion-editar-dialog/observacion-editar-dialog.component';
import {
    ObservacionGeneralDialogComponent,
    ObservacionGeneralDialogResult,
} from '../observacion-general-dialog/observacion-general-dialog.component';
import {
    FinalizarVisitaDialogComponent,
    FinalizarVisitaDialogResult,
} from '../finalizar-visita-dialog/finalizar-visita-dialog.component';

@Component({
    selector: 'app-cargar-visita',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        ObraSearchPanelComponent,
        ObraListComponent,
        VisitaHeaderComponent,
        VisitaCabeceraCardComponent,
        ObservacionesListComponent,
    ],
    templateUrl: './cargar-visita.component.html',
})
export class CargarVisitaComponent implements OnInit, CustomPageComponent {
    @Output() actionStateChange = new EventEmitter<{ key: string; changes: Partial<ActionDef> }>();

    private _visitaService = inject(CargarVisitaService);
    private _authService = inject(AuthService);
    private _notificationService = inject(NotificationService);
    private _dialogService = inject(DialogService);
    private _dialog = inject(MatDialog);
    private _i18n = inject(I18nService);
    private _route = inject(ActivatedRoute);
    private _router = inject(Router);
    private _pageWrapper = inject(PageComponentWrapperComponent, { optional: true });

    readonly PERMISO_ENVIO_INFORME = 'VISITA_CONSULTA_ENVIO_INFORME';
    private readonly I18N_DICT = 'cargar_visita';

    obras: ObraItem[] = [];
    filtroObra = '';
    selectedCliente = 'todos';
    orderBy: ObraOrderBy = 'default';
    viewMode: ObraViewMode = 'cards';
    obraSeleccionadaId: number | null = null;
    cargandoObras = false;
    iniciandoVisita = false;

    visitaActiva: VisitaActiva | null = null;
    cargandoDatosVisita = false;
    finalizandoVisita = false;
    guardandoClima = false;
    guardandoObsGeneral = false;

    pisos: ComboItem[] = [];
    rubrosSectores: ComboItem[] = [];
    locales: ComboItem[] = [];
    ultimaUbicacion: UltimaUbicacion = {
        pisoId: null,
        rubroSectorId: null,
        localId: null,
    };

    observaciones: ObservacionItem[] = [];

    private t(key: string, params?: Record<string, string>): string {
        let text = this._i18n.translate(key, this.I18N_DICT);
        if (params) {
            Object.entries(params).forEach(([k, v]) => {
                text = text.replace(new RegExp(`{{${k}}}`, 'g'), v);
            });
        }
        return text;
    }

    ngOnInit(): void {
        this.cargarObras();
    }

    onAction(action: ActionDef): void {
        if (action.actionNameKey === 'cargar_visita_action_finalizar' && this.visitaActiva) {
            this.finalizarVisita();
        }
    }

    get clientesDisponibles(): string[] {
        return [...new Set(this.obras.map(o => o.clienteNombre).filter(Boolean))].sort((a, b) =>
            a.localeCompare(b)
        );
    }

    get obrasFiltradas(): ObraItem[] {
        const term = this.filtroObra.trim().toLowerCase();
        let result = this.obras.filter(o => {
            const matchCliente = this.selectedCliente === 'todos' || o.clienteNombre === this.selectedCliente;
            const matchQuery =
                !term ||
                o.nombre.toLowerCase().includes(term) ||
                o.codigo.toLowerCase().includes(term) ||
                o.clienteNombre.toLowerCase().includes(term) ||
                (o.direccion?.toLowerCase().includes(term) ?? false);
            return matchCliente && matchQuery;
        });

        switch (this.orderBy) {
            case 'nombreAsc':
                result = [...result].sort((a, b) => a.nombre.localeCompare(b.nombre));
                break;
            case 'nombreDesc':
                result = [...result].sort((a, b) => b.nombre.localeCompare(a.nombre));
                break;
            case 'codigoAsc':
                result = [...result].sort((a, b) => a.codigo.localeCompare(b.codigo));
                break;
            case 'ultimaVisitaDesc':
                result = [...result].sort((a, b) =>
                    (b.fechaUltimaVisita || '').localeCompare(a.fechaUltimaVisita || '')
                );
                break;
        }
        return result;
    }

    get cantidadNuevas(): number {
        return this.observaciones.filter(o => o.esNueva).length;
    }

    get cantidadActualizadas(): number {
        return this.observaciones.filter(o => !o.esNueva && o.modificada).length;
    }

    get ultimaUbicacionTexto(): string | null {
        const { pisoId, rubroSectorId, localId } = this.ultimaUbicacion;
        if (!pisoId && !rubroSectorId && !localId) {
            return null;
        }
        const piso = this.pisos.find(p => p.id === pisoId)?.nombre;
        const local = this.locales.find(l => l.id === localId)?.nombre;
        const rubro = this.rubrosSectores.find(r => r.id === rubroSectorId)?.nombre;
        return [piso, local, rubro].filter(Boolean).join(' · ');
    }

    private getUltimaUbicacionStorageKey(idObra: number): string {
        return `azimut_cv_ultima_ubicacion_${idObra}`;
    }

    private guardarUltimaUbicacion(idObra: number, ubicacion: UltimaUbicacion): void {
        this.ultimaUbicacion = { ...ubicacion };
        try {
            localStorage.setItem(this.getUltimaUbicacionStorageKey(idObra), JSON.stringify(ubicacion));
        } catch {
            //
        }
    }

    private restaurarUltimaUbicacion(idObra: number): void {
        try {
            const raw = localStorage.getItem(this.getUltimaUbicacionStorageKey(idObra));
            if (!raw) {
                return;
            }
            const parsed = JSON.parse(raw) as Partial<UltimaUbicacion>;
            const pisoId = this.pisos.some(p => p.id === parsed.pisoId) ? (parsed.pisoId ?? null) : null;
            const localId = this.locales.some(l => l.id === parsed.localId) ? (parsed.localId ?? null) : null;
            const rubroSectorId = this.rubrosSectores.some(r => r.id === parsed.rubroSectorId)
                ? (parsed.rubroSectorId ?? null)
                : null;
            this.ultimaUbicacion = { pisoId, localId, rubroSectorId };
        } catch {
            //
        }
    }

    limpiarFiltrosObra(): void {
        this.filtroObra = '';
        this.selectedCliente = 'todos';
        this.orderBy = 'default';
    }

    cargarObras(): void {
        this.cargandoObras = true;
        const obraIdParam = this._route.snapshot.queryParamMap.get('obraId');
        const obraIdInicial = obraIdParam ? Number(obraIdParam) : null;

        this._visitaService.getObras().subscribe({
            next: obras => {
                this.obras = obras;
                this.cargandoObras = false;

                if (obraIdInicial) {
                    const obraEncontrada = this.obras.find(o => o.id === obraIdInicial);
                    this._router.navigate([], {
                        relativeTo: this._route,
                        queryParams: {},
                        replaceUrl: true,
                    });
                    if (obraEncontrada) {
                        this.seleccionarObra(obraEncontrada);
                    }
                }
            },
            error: err => {
                console.error('Error cargando obras:', err);
                this._notificationService.notifyError(this.t('cv_obras_error_carga'));
                this.cargandoObras = false;
            },
        });
    }

    seleccionarObra(obra: ObraItem): void {
        if (this.iniciandoVisita) {
            return;
        }
        this.obraSeleccionadaId = obra.id;

        const direccionHtml = obra.direccion
            ? `<div><strong>${this.t('cv_iniciar_visita_direccion')}:</strong> ${obra.direccion}</div>`
            : '';
        const ultimaVisitaValor = obra.fechaUltimaVisita || this.t('cv_obras_sin_registros');
        const ultimaVisitaHtml = `<div><strong>${this.t('cv_obras_ultima_visita')}:</strong> ${ultimaVisitaValor}</div>`;

        this._dialogService.showQuestionModal({
            title: this.t('cv_iniciar_visita_titulo'),
            message: `
                <div class="space-y-1.5 text-left mt-2 p-3.5 rounded-xl border bg-default text-md">
                    <div class="text-sm font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">${obra.codigo}</div>
                    <div class="font-semibold text-default text-base">${obra.nombre}</div>
                    <div><strong>${this.t('cv_iniciar_visita_cliente')}:</strong> ${obra.clienteNombre}</div>
                    ${direccionHtml}
                    ${ultimaVisitaHtml}
                </div>
            `,
            icon: {
                show: true,
                name: 'heroicons_outline:building-office-2',
                color: 'primary',
            },
            actions: {
                confirm: {
                    show: true,
                    label: this.t('cv_iniciar_visita_btn'),
                    color: 'primary',
                },
                cancel: {
                    show: true,
                    label: this.t('cv_cancelar'),
                },
            },
            onReject: () => {
                this.obraSeleccionadaId = null;
            },
            onSubmit: () => {
                this.iniciandoVisita = true;
                return this._visitaService.iniciarVisita(obra).pipe(
                    tap(visita => {
                        this.visitaActiva = visita;
                        this.iniciandoVisita = false;
                        this.actualizarSubtituloPagina('cargar_visita_subtitle_en_curso');
                        this._notificationService.notifySuccess(this.t('cv_iniciar_visita_ok', { obra: obra.nombre }));
                        this.cargarDatosDeVisita(obra.id);
                    }),
                    catchError(err => {
                        console.error('Error al iniciar visita:', err);
                        this._notificationService.notifyError(this.t('cv_iniciar_visita_error'));
                        this.iniciandoVisita = false;
                        return EMPTY;
                    })
                );
            },
        });
    }

    private cargarDatosDeVisita(idObra: number): void {
        this.cargandoDatosVisita = true;
        forkJoin({
            observaciones: this._visitaService.getObservacionesAbiertas(idObra),
            combos: this._visitaService.getCombosVisita(),
        }).subscribe({
            next: ({ observaciones, combos }) => {
                this.observaciones = observaciones;
                this.pisos = combos.pisos;
                this.rubrosSectores = combos.rubrosSectores;
                this.locales = combos.locales;
                this.restaurarUltimaUbicacion(idObra);
                this.cargandoDatosVisita = false;
            },
            error: err => {
                console.error('Error cargando datos de visita:', err);
                this._notificationService.notifyError(this.t('cv_datos_visita_error'));
                this.cargandoDatosVisita = false;
            },
        });
    }

    guardarClima(clima: string): void {
        if (!this.visitaActiva || this.guardandoClima) {
            return;
        }
        this.guardandoClima = true;
        this._visitaService.actualizarCabeceraVisita({
            idVisita: this.visitaActiva.id,
            idObra: this.visitaActiva.idObra,
            condicionesClimaticas: clima,
        }).subscribe({
            next: () => {
                if (this.visitaActiva) {
                    this.visitaActiva.condicionesClimaticas = clima;
                }
                this.guardandoClima = false;
                this._notificationService.notifySuccess(this.t('cv_clima_guardado_ok', { clima }));
            },
            error: err => {
                console.error('Error guardando condición climática:', err);
                this._notificationService.notifyError(this.t('cv_clima_guardado_error'));
                this.guardandoClima = false;
            },
        });
    }

    abrirModalObservacionGeneral(): void {
        if (!this.visitaActiva || this.guardandoObsGeneral) {
            return;
        }

        const dialogRef = this._dialog.open(ObservacionGeneralDialogComponent, {
            width: '560px',
            maxWidth: '95vw',
            disableClose: true,
            panelClass: 'control-mat-dialog',
            data: {
                observacionesGenerales: this.visitaActiva.observacionesGenerales,
            },
        });

        dialogRef.afterClosed().subscribe((result: ObservacionGeneralDialogResult | null) => {
            if (!result || !this.visitaActiva) {
                return;
            }

            this.guardandoObsGeneral = true;
            this._visitaService.actualizarCabeceraVisita({
                idVisita: this.visitaActiva.id,
                idObra: this.visitaActiva.idObra,
                observacionesGenerales: result.observacionesGenerales,
            }).subscribe({
                next: () => {
                    if (this.visitaActiva) {
                        this.visitaActiva.observacionesGenerales = result.observacionesGenerales;
                    }
                    this.guardandoObsGeneral = false;
                    this._notificationService.notifySuccess(this.t('cv_obs_general_guardada_ok'));
                },
                error: err => {
                    console.error('Error guardando observación general:', err);
                    this._notificationService.notifyError(this.t('cv_obs_general_guardada_error'));
                    this.guardandoObsGeneral = false;
                },
            });
        });
    }

    abrirAgregarObservacion(): void {
        if (!this.visitaActiva) {
            return;
        }

        const dialogRef = this._dialog.open(ObservacionNuevaDialogComponent, {
            width: '680px',
            maxWidth: '95vw',
            disableClose: true,
            panelClass: 'control-mat-dialog',
            data: {
                pisos: this.pisos,
                rubrosSectores: this.rubrosSectores,
                locales: this.locales,
                ultimaUbicacion: this.ultimaUbicacion,
            },
        });

        dialogRef.afterClosed().subscribe((result: ObservacionNuevaDialogResult | null) => {
            if (!result || !this.visitaActiva) {
                return;
            }

            this.guardarUltimaUbicacion(this.visitaActiva.idObra, {
                pisoId: result.piso.id,
                rubroSectorId: result.rubroSector.id,
                localId: result.local.id,
            });

            const nuevaObs: ObservacionItem = {
                id: `NEW_${Date.now()}`,
                idObra: this.visitaActiva.idObra,
                codigo: `NUEVA-${this.cantidadNuevas + 1}`,
                texto: result.texto,
                prioridad: result.prioridad,
                estado: 'ABIERTA',
                piso: result.piso,
                rubroSector: result.rubroSector,
                local: result.local,
                imagenes: result.imagenes,
                comentario: '',
                fechaCreacion: new Date().toISOString().slice(0, 10),
                esNueva: true,
                modificada: false,
            };

            this._visitaService.crearObservacion(this.visitaActiva.id, nuevaObs).subscribe({
                next: () => {
                    this.observaciones = [nuevaObs, ...this.observaciones];
                    this._notificationService.notifySuccess(this.t('cv_obs_creada_ok'));
                },
                error: err => {
                    console.error('Error al guardar observación:', err);
                    this._notificationService.notifyError(this.t('cv_obs_creada_error'));
                },
            });
        });
    }

    abrirEditarObservacionNueva(obs: ObservacionItem): void {
        if (!obs.esNueva || !this.visitaActiva) {
            return;
        }

        const dialogRef = this._dialog.open(ObservacionNuevaDialogComponent, {
            width: '680px',
            maxWidth: '95vw',
            disableClose: true,
            panelClass: 'control-mat-dialog',
            data: {
                pisos: this.pisos,
                rubrosSectores: this.rubrosSectores,
                locales: this.locales,
                ultimaUbicacion: this.ultimaUbicacion,
                observacion: obs,
            },
        });

        dialogRef.afterClosed().subscribe((result: ObservacionNuevaDialogResult | null) => {
            if (!result || !this.visitaActiva) {
                return;
            }

            this.guardarUltimaUbicacion(this.visitaActiva.idObra, {
                pisoId: result.piso.id,
                rubroSectorId: result.rubroSector.id,
                localId: result.local.id,
            });

            const actualizada: ObservacionItem = {
                ...obs,
                texto: result.texto,
                prioridad: result.prioridad,
                piso: result.piso,
                rubroSector: result.rubroSector,
                local: result.local,
                imagenes: result.imagenes,
            };

            this._visitaService.crearObservacion(this.visitaActiva.id, actualizada).subscribe({
                next: () => {
                    this.observaciones = this.observaciones.map(item =>
                        item.id === obs.id ? actualizada : item
                    );
                    this._notificationService.notifySuccess(this.t('cv_obs_actualizada_ok'));
                },
                error: err => {
                    console.error('Error actualizando observación:', err);
                    this._notificationService.notifyError(this.t('cv_obs_actualizada_error'));
                },
            });
        });
    }

    abrirEditarObservacionPrevia(obs: ObservacionItem): void {
        if (obs.esNueva || !this.visitaActiva) {
            return;
        }

        const dialogRef = this._dialog.open(ObservacionEditarDialogComponent, {
            width: '560px',
            maxWidth: '95vw',
            disableClose: true,
            panelClass: 'control-mat-dialog',
            data: obs,
        });

        dialogRef.afterClosed().subscribe((result: ObservacionEditarDialogResult | null) => {
            if (!result || !this.visitaActiva) {
                return;
            }

            this._visitaService.actualizarObservacion({
                idObservacion: obs.id,
                idVisita: this.visitaActiva.id,
                estado: result.estado,
                comentario: result.comentario,
            }).subscribe({
                next: () => {
                    obs.estado = result.estado;
                    obs.comentario = result.comentario;
                    obs.modificada = true;
                    this._notificationService.notifySuccess(this.t('cv_obs_previa_actualizada_ok'));
                },
                error: err => {
                    console.error('Error actualizando observación previa:', err);
                    this._notificationService.notifyError(this.t('cv_obs_actualizada_error'));
                },
            });
        });
    }

    eliminarObservacionNueva(obs: ObservacionItem): void {
        if (!obs.esNueva || !this.visitaActiva) {
            return;
        }

        const idVisita = this.visitaActiva.id;
        const resumen = obs.texto.length > 90 ? `${obs.texto.slice(0, 90)}...` : obs.texto;

        this._dialogService.showQuestionModal({
            title: this.t('cv_obs_eliminar_titulo'),
            message: `${this.t('cv_obs_eliminar_mensaje')}<div class="mt-2 p-3 rounded-xl border bg-default text-left text-sm text-default">${resumen}</div>`,
            icon: {
                show: true,
                name: 'heroicons_outline:trash',
                color: 'warn',
            },
            actions: {
                confirm: {
                    show: true,
                    label: this.t('cv_eliminar'),
                    color: 'warn',
                },
                cancel: {
                    show: true,
                    label: this.t('cv_cancelar'),
                },
            },
            onSubmit: () => {
                return this._visitaService.eliminarObservacion(idVisita, obs.id).pipe(
                    tap(() => {
                        this.observaciones = this.observaciones.filter(item => item.id !== obs.id);
                        this._notificationService.notifySuccess(this.t('cv_obs_eliminada_ok'));
                    }),
                    catchError(err => {
                        console.error('Error eliminando observación:', err);
                        this._notificationService.notifyError(this.t('cv_obs_eliminada_error'));
                        return EMPTY;
                    })
                );
            },
        });
    }

    finalizarVisita(): void {
        if (!this.visitaActiva || this.finalizandoVisita) {
            return;
        }

        const puedeConsultarEnvioInforme = this._authService.hasPermission(this.PERMISO_ENVIO_INFORME);

        const dialogRef = this._dialog.open(FinalizarVisitaDialogComponent, {
            width: '480px',
            maxWidth: '95vw',
            disableClose: true,
            panelClass: 'control-mat-dialog',
            data: {
                obraNombre: this.visitaActiva.obra.nombre,
                cantidadNuevas: this.cantidadNuevas,
                cantidadActualizadas: this.cantidadActualizadas,
                puedeConsultarEnvioInforme,
            },
        });

        dialogRef.afterClosed().subscribe((result: FinalizarVisitaDialogResult | null) => {
            if (!result?.confirmado || !this.visitaActiva) {
                return;
            }

            const payload: FinalizarVisitaPayload = {
                idVisita: this.visitaActiva.id,
                idObra: this.visitaActiva.idObra,
                condicionesClimaticas: this.visitaActiva.condicionesClimaticas.trim(),
                observacionesGenerales: this.visitaActiva.observacionesGenerales.trim(),
                observacionesNuevas: this.observaciones.filter(o => o.esNueva),
                observacionesActualizadas: this.observaciones.filter(o => !o.esNueva && o.modificada),
                enviarInforme: result.enviarInforme,
                finalizarVisita: true,
            };

            this.finalizandoVisita = true;
            this._visitaService.finalizarVisita(payload).subscribe({
                next: res => {
                    this.finalizandoVisita = false;
                    const msg = res?.message || this.t('cv_finalizar_ok_default');
                    this._notificationService.notifySuccess(
                        result.enviarInforme ? `${msg} ${this.t('cv_finalizar_con_informe')}` : msg
                    );
                    this.reiniciarEstado();
                },
                error: err => {
                    console.error('Error al finalizar visita:', err);
                    this._notificationService.notifyError(this.t('cv_finalizar_error'));
                    this.finalizandoVisita = false;
                },
            });
        });
    }

    private reiniciarEstado(): void {
        this.visitaActiva = null;
        this.observaciones = [];
        this.obraSeleccionadaId = null;
        this.ultimaUbicacion = {
            pisoId: null,
            rubroSectorId: null,
            localId: null,
        };
        this.actualizarSubtituloPagina('cargar_visita_subtitle');
    }

    private actualizarSubtituloPagina(subtitleKey: string): void {
        if (this._pageWrapper?.definition) {
            this._pageWrapper.definition.subtitleKey = subtitleKey;
        }
    }
}
