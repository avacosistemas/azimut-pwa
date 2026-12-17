import { Component, Inject, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DynamicField, DynamicFormComponent, I18nService, TranslatePipe } from '@fwk/core';

export interface ObservacionGeneralDialogData {
    observacionesGenerales: string;
}

export interface ObservacionGeneralDialogResult {
    observacionesGenerales: string;
}

@Component({
    selector: 'app-observacion-general-dialog',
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
    templateUrl: './observacion-general-dialog.component.html',
})
export class ObservacionGeneralDialogComponent implements OnInit {
    @ViewChild(DynamicFormComponent) dynamicForm?: DynamicFormComponent;

    private _dialogRef = inject(MatDialogRef<ObservacionGeneralDialogComponent>);
    private _i18n = inject(I18nService);

    parentForm = new FormGroup({});
    fields: DynamicField<any>[] = [];
    entity: Record<string, any> = {};
    esEdicion = false;

    constructor(@Inject(MAT_DIALOG_DATA) public data: ObservacionGeneralDialogData) {}

    ngOnInit(): void {
        const valorInicial = this.data?.observacionesGenerales ?? '';
        this.esEdicion = valorInicial.trim().length > 0;
        this.entity = {
            observacionesGenerales: valorInicial,
        };
        this.fields = [
            {
                key: 'observacionesGenerales',
                labelKey: 'cv_obs_general_campo_label',
                label: this._i18n.translate('cv_obs_general_campo_label', 'cargar_visita'),
                controlType: 'textarea',
                required: true,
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
        const result: ObservacionGeneralDialogResult = {
            observacionesGenerales: String(val.observacionesGenerales ?? '').trim(),
        };
        this._dialogRef.close(result);
    }

    cancelar(): void {
        this._dialogRef.close(null);
    }
}
