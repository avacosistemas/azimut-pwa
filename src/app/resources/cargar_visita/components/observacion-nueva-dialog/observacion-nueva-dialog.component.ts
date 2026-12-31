import { Component, Inject, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
    DynamicField,
    DynamicFormComponent,
    I18nService,
    TranslatePipe,
} from '@fwk/core';
import {
    ComboItem,
    ObservacionImagen,
    ObservacionItem,
    PrioridadObservacion,
    UltimaUbicacion,
} from '../../models/cargar_visita.model';
import { FotoManagerComponent } from '../foto-manager/foto-manager.component';

export interface ObservacionNuevaDialogData {
    pisos: ComboItem[];
    rubrosSectores: ComboItem[];
    locales: ComboItem[];
    ultimaUbicacion: UltimaUbicacion;
    observacion?: ObservacionItem;
}

export interface ObservacionNuevaDialogResult {
    texto: string;
    prioridad: PrioridadObservacion;
    piso: ComboItem;
    rubroSector: ComboItem;
    local: ComboItem;
    imagenes: ObservacionImagen[];
}

@Component({
    selector: 'app-observacion-nueva-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        DynamicFormComponent,
        FotoManagerComponent,
        TranslatePipe,
    ],
    templateUrl: './observacion-nueva-dialog.component.html',
})
export class ObservacionNuevaDialogComponent implements OnInit {
    @ViewChild(DynamicFormComponent) dynamicForm?: DynamicFormComponent;

    private _dialogRef = inject(MatDialogRef<ObservacionNuevaDialogComponent>);
    private _i18n = inject(I18nService);

    parentForm = new FormGroup({});
    fields: DynamicField<any>[] = [];
    entity: Record<string, any> = {};

    imagenes: ObservacionImagen[] = [];
    procesandoImagenes = false;
    tieneUbicacionPrecargada = false;
    precargadaPiso: string | null = null;
    precargadaLocal: string | null = null;
    precargadaRubro: string | null = null;
    esEdicion = false;

    constructor(@Inject(MAT_DIALOG_DATA) public data: ObservacionNuevaDialogData) {}

    private t(key: string): string {
        return this._i18n.translate(key, 'cargar_visita');
    }

    ngOnInit(): void {
        const obs = this.data.observacion;
        this.esEdicion = !!obs;

        if (obs) {
            this.tieneUbicacionPrecargada = false;
            this.precargadaPiso = null;
            this.precargadaLocal = null;
            this.precargadaRubro = null;
            this.imagenes = (obs.imagenes ?? []).map(img => ({ ...img }));
            this.entity = {
                pisoId: obs.piso?.id ?? null,
                localId: obs.local?.id ?? null,
                rubroSectorId: obs.rubroSector?.id ?? null,
                prioridad: obs.prioridad ?? ('MEDIA' as PrioridadObservacion),
                texto: obs.texto ?? '',
            };
        } else {
            const { pisoId, rubroSectorId, localId } = this.data.ultimaUbicacion;
            this.tieneUbicacionPrecargada = !!(pisoId || rubroSectorId || localId);
            if (this.tieneUbicacionPrecargada) {
                this.precargadaPiso = this.data.pisos.find(p => p.id === pisoId)?.nombre ?? null;
                this.precargadaLocal = this.data.locales.find(l => l.id === localId)?.nombre ?? null;
                this.precargadaRubro = this.data.rubrosSectores.find(r => r.id === rubroSectorId)?.nombre ?? null;
            }
            this.entity = {
                pisoId: pisoId ?? null,
                localId: localId ?? null,
                rubroSectorId: rubroSectorId ?? null,
                prioridad: 'MEDIA' as PrioridadObservacion,
                texto: '',
            };
        }

        this.fields = [
            {
                key: 'pisoId',
                labelKey: 'cv_obs_filtro_piso_nivel',
                label: this.t('cv_obs_filtro_piso_nivel'),
                controlType: 'select',
                required: true,
                colSpan: 2,
                options: {
                    handlerSourceData: false,
                    elementLabel: 'nombre',
                    elementValue: 'id',
                    fromData: this.data.pisos,
                },
            },
            {
                key: 'localId',
                labelKey: 'cv_obs_campo_local',
                label: this.t('cv_obs_campo_local'),
                controlType: 'select',
                required: true,
                colSpan: 2,
                options: {
                    handlerSourceData: false,
                    elementLabel: 'nombre',
                    elementValue: 'id',
                    fromData: this.data.locales,
                },
            },
            {
                key: 'rubroSectorId',
                labelKey: 'cv_obs_campo_rubro_sector',
                label: this.t('cv_obs_campo_rubro_sector'),
                controlType: 'select',
                required: true,
                colSpan: 2,
                options: {
                    handlerSourceData: false,
                    elementLabel: 'nombre',
                    elementValue: 'id',
                    fromData: this.data.rubrosSectores,
                },
            },
            {
                key: 'prioridad',
                labelKey: 'cv_obs_campo_prioridad',
                label: this.t('cv_obs_campo_prioridad'),
                controlType: 'select',
                required: true,
                value: this.entity['prioridad'] ?? 'MEDIA',
                colSpan: 2,
                options: {
                    handlerSourceData: false,
                    elementLabel: 'label',
                    elementValue: 'id',
                    fromData: [
                        { id: 'BAJA', label: this.t('cv_prioridad_baja') },
                        { id: 'MEDIA', label: this.t('cv_prioridad_media') },
                        { id: 'ALTA', label: this.t('cv_prioridad_alta') },
                    ],
                },
            },
            {
                key: 'texto',
                labelKey: 'cv_obs_campo_texto',
                label: this.t('cv_obs_campo_texto'),
                controlType: 'textarea',
                required: true,
                colSpan: 4,
                minLength: 3,
            },
        ];
    }

    guardar(): void {
        const subForm = this.parentForm.get(DynamicFormComponent.subFormName) as FormGroup | null;
        if (!subForm) {
            return;
        }
        if (subForm.invalid) {
            subForm.markAllAsTouched();
            Object.values(subForm.controls).forEach(ctrl => {
                ctrl.markAsTouched();
                ctrl.markAsDirty();
                ctrl.updateValueAndValidity({ onlySelf: true, emitEvent: true });
            });
            this.dynamicForm?.onFormValuesChanged();
            return;
        }

        const val = subForm.getRawValue();
        const piso = this.data.pisos.find(p => p.id === val.pisoId);
        const rubroSector = this.data.rubrosSectores.find(r => r.id === val.rubroSectorId);
        const local = this.data.locales.find(l => l.id === val.localId);

        if (!piso || !rubroSector || !local) {
            return;
        }

        const result: ObservacionNuevaDialogResult = {
            texto: String(val.texto ?? '').trim(),
            prioridad: val.prioridad as PrioridadObservacion,
            piso,
            rubroSector,
            local,
            imagenes: [...this.imagenes],
        };

        this._dialogRef.close(result);
    }

    cancelar(): void {
        this._dialogRef.close(null);
    }
}
