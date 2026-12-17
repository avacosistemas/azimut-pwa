import { Component, Inject, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DynamicField, DynamicFormComponent, I18nService, TranslatePipe } from '@fwk/core';
import { EstadoObservacion, ObservacionItem } from '../../models/cargar_visita.model';

export interface ObservacionEditarDialogResult {
    estado: EstadoObservacion;
    comentario: string;
}

@Component({
    selector: 'app-observacion-editar-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        DynamicFormComponent,
        TranslatePipe,
    ],
    templateUrl: './observacion-editar-dialog.component.html',
})
export class ObservacionEditarDialogComponent implements OnInit {
    @ViewChild(DynamicFormComponent) dynamicForm?: DynamicFormComponent;

    private _dialogRef = inject(MatDialogRef<ObservacionEditarDialogComponent>);
    private _i18n = inject(I18nService);

    parentForm = new FormGroup({});
    fields: DynamicField<any>[] = [];
    entity: Record<string, any> = {};

    constructor(@Inject(MAT_DIALOG_DATA) public observacion: ObservacionItem) {}

    private t(key: string): string {
        return this._i18n.translate(key, 'cargar_visita');
    }

    ngOnInit(): void {
        this.entity = {
            estado: this.observacion.estado,
            comentario: this.observacion.comentario ?? '',
        };

        this.fields = [
            {
                key: 'estado',
                labelKey: 'cv_obs_campo_nuevo_estado',
                label: this.t('cv_obs_campo_nuevo_estado'),
                controlType: 'select',
                required: true,
                colSpan: 4,
                options: {
                    handlerSourceData: false,
                    elementLabel: 'label',
                    elementValue: 'id',
                    fromData: [
                        { id: 'ABIERTA', label: this.t('cv_estado_abierta') },
                        { id: 'OBSERVADA', label: this.t('cv_estado_observada') },
                        { id: 'EN_CORRECCION', label: this.t('cv_estado_en_correccion') },
                        { id: 'CONFORME', label: this.t('cv_estado_conforme') },
                        { id: 'RESUELTA', label: this.t('cv_estado_resuelta') },
                        { id: 'CERRADA', label: this.t('cv_estado_cerrada') },
                    ],
                },
            },
            {
                key: 'comentario',
                labelKey: 'cv_obs_campo_comentario',
                label: this.t('cv_obs_campo_comentario'),
                controlType: 'textarea',
                required: false,
                colSpan: 4,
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
        const result: ObservacionEditarDialogResult = {
            estado: val.estado as EstadoObservacion,
            comentario: String(val.comentario ?? '').trim(),
        };
        this._dialogRef.close(result);
    }

    cancelar(): void {
        this._dialogRef.close(null);
    }
}
