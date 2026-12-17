export type PrioridadObservacion = 'BAJA' | 'MEDIA' | 'ALTA';

export type EstadoObservacion =
    | 'ABIERTA'
    | 'OBSERVADA'
    | 'EN_CORRECCION'
    | 'CONFORME'
    | 'RESUELTA'
    | 'CERRADA';

export interface ObraItem {
    id: number;
    codigo: string;
    nombre: string;
    clienteNombre: string;
    direccion?: string;
    estado?: string;
    fechaUltimaVisita?: string | null;
}

export interface ComboItem {
    id: number;
    nombre: string;
}

export interface CombosVisitaResponse {
    pisos: ComboItem[];
    rubrosSectores: ComboItem[];
    locales: ComboItem[];
}

export interface ObservacionImagen {
    id: string;
    nombre: string;
    dataUrl: string;
    sizeBytes?: number;
    width?: number;
    height?: number;
}

export interface ObservacionItem {
    id: number | string;
    idObra: number;
    codigo?: string;
    texto: string;
    prioridad: PrioridadObservacion;
    estado: EstadoObservacion;
    piso: ComboItem;
    rubroSector: ComboItem;
    local: ComboItem;
    imagenes: ObservacionImagen[];
    comentario?: string;
    fechaCreacion?: string;
    esNueva: boolean;
    modificada?: boolean;
}

export interface UltimaUbicacion {
    pisoId: number | null;
    rubroSectorId: number | null;
    localId: number | null;
}

export interface VisitaActiva {
    id: number;
    numero?: number;
    idObra: number;
    obra: ObraItem;
    inicioVisita: boolean;
    estado: string;
    fecha?: string;
    horaInicio?: string;
    condicionesClimaticas: string;
    observacionesGenerales: string;
}

export interface IniciarVisitaPayload {
    idObra: number;
    inicioVisita: true;
}

export interface FinalizarVisitaPayload {
    idVisita: number;
    idObra: number;
    condicionesClimaticas: string;
    observacionesGenerales: string;
    observacionesNuevas: ObservacionItem[];
    observacionesActualizadas: ObservacionItem[];
    enviarInforme: boolean;
    finalizarVisita: true;
}

export interface ApiResponse<T> {
    status?: string;
    ok: boolean;
    message?: string;
    data: T;
}
