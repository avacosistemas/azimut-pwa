import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
    ApiResponse,
    CombosVisitaResponse,
    EstadoObservacion,
    FinalizarVisitaPayload,
    IniciarVisitaPayload,
    ObraItem,
    ObservacionItem,
    VisitaActiva,
} from '../models/cargar_visita.model';

export interface ActualizarCabeceraVisitaPayload {
    idVisita: number;
    idObra: number;
    condicionesClimaticas?: string;
    observacionesGenerales?: string;
}

export interface ActualizarObservacionPayload {
    idObservacion: number | string;
    idVisita: number;
    estado: EstadoObservacion;
    comentario: string;
}

@Injectable({ providedIn: 'root' })
export class CargarVisitaService {
    private _http = inject(HttpClient);

    private readonly URL_OBRAS = 'assets/mocks/obras.json';
    private readonly URL_INICIAR_VISITA = 'assets/mocks/iniciar-visita.json';
    private readonly URL_ACTUALIZAR_VISITA = 'assets/mocks/actualizar-visita.json';
    private readonly URL_OBSERVACIONES_ABIERTAS = 'assets/mocks/observaciones-abiertas.json';
    private readonly URL_GUARDAR_OBSERVACION = 'assets/mocks/guardar-observacion.json';
    private readonly URL_ACTUALIZAR_OBSERVACION = 'assets/mocks/actualizar-observacion.json';
    private readonly URL_COMBOS_VISITA = 'assets/mocks/combos-visita.json';
    private readonly URL_FINALIZAR_VISITA = 'assets/mocks/finalizar-visita.json';

    getObras(): Observable<ObraItem[]> {
        return this._http.get<ApiResponse<ObraItem[]>>(this.URL_OBRAS).pipe(
            map(res => res?.data ?? [])
        );
    }

    iniciarVisita(obra: ObraItem): Observable<VisitaActiva> {
        const payload: IniciarVisitaPayload = {
            idObra: obra.id,
            inicioVisita: true,
        };

        return this._http.post<ApiResponse<any>>(this.URL_INICIAR_VISITA, payload).pipe(
            map(res => {
                const data = res?.data ?? {};
                return {
                    id: data.id ?? Date.now(),
                    numero: data.numero,
                    idObra: obra.id,
                    obra,
                    inicioVisita: true,
                    estado: data.estado ?? 'EN_CURSO',
                    fecha: data.fecha ?? new Date().toISOString().slice(0, 10),
                    horaInicio: data.horaInicio ?? new Date().toTimeString().slice(0, 5),
                    condicionesClimaticas: data.condicionesClimaticas ?? '',
                    observacionesGenerales: data.observacionesGenerales ?? '',
                };
            })
        );
    }

    actualizarCabeceraVisita(payload: ActualizarCabeceraVisitaPayload): Observable<ApiResponse<{ updated: boolean }>> {
        return this._http.post<ApiResponse<{ updated: boolean }>>(this.URL_ACTUALIZAR_VISITA, payload);
    }

    getObservacionesAbiertas(idObra: number): Observable<ObservacionItem[]> {
        return this._http.get<ApiResponse<any[]>>(this.URL_OBSERVACIONES_ABIERTAS).pipe(
            map(res => {
                const items = res?.data ?? [];
                return items
                    .filter(item => item.idObra === idObra)
                    .map(item => ({
                        ...item,
                        imagenes: item.imagenes ?? [],
                        comentario: item.comentario ?? '',
                        esNueva: false,
                        modificada: false,
                    }));
            })
        );
    }

    crearObservacion(idVisita: number, observacion: ObservacionItem): Observable<ApiResponse<{ saved: boolean }>> {
        return this._http.post<ApiResponse<{ saved: boolean }>>(this.URL_GUARDAR_OBSERVACION, {
            idVisita,
            observacion,
        });
    }

    actualizarObservacion(payload: ActualizarObservacionPayload): Observable<ApiResponse<{ updated: boolean }>> {
        return this._http.post<ApiResponse<{ updated: boolean }>>(this.URL_ACTUALIZAR_OBSERVACION, payload);
    }

    eliminarObservacion(idVisita: number, idObservacion: number | string): Observable<ApiResponse<{ updated: boolean }>> {
        return this._http.post<ApiResponse<{ updated: boolean }>>(this.URL_ACTUALIZAR_OBSERVACION, {
            idVisita,
            idObservacion,
            deleted: true,
        });
    }

    getCombosVisita(): Observable<CombosVisitaResponse> {
        return this._http.get<ApiResponse<CombosVisitaResponse>>(this.URL_COMBOS_VISITA).pipe(
            map(res => res?.data ?? { pisos: [], rubrosSectores: [], locales: [] })
        );
    }

    finalizarVisita(payload: FinalizarVisitaPayload): Observable<ApiResponse<{ finalizada: boolean }>> {
        return this._http.post<ApiResponse<{ finalizada: boolean }>>(this.URL_FINALIZAR_VISITA, payload);
    }
}
