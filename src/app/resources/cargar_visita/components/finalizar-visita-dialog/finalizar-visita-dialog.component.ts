import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FwkAlertComponent, TranslatePipe } from '@fwk/core';

export interface FinalizarVisitaDialogData {
    obraNombre: string;
    cantidadNuevas: number;
    cantidadActualizadas: number;
    puedeConsultarEnvioInforme: boolean;
}

export interface FinalizarVisitaDialogResult {
    confirmado: true;
    enviarInforme: boolean;
}

@Component({
    selector: 'app-finalizar-visita-dialog',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatSlideToggleModule,
        FwkAlertComponent,
        TranslatePipe,
    ],
    templateUrl: './finalizar-visita-dialog.component.html',
})
export class FinalizarVisitaDialogComponent {
    private _dialogRef = inject(MatDialogRef<FinalizarVisitaDialogComponent>);

    enviarInforme = false;

    constructor(@Inject(MAT_DIALOG_DATA) public data: FinalizarVisitaDialogData) {}

    confirmar(): void {
        const result: FinalizarVisitaDialogResult = {
            confirmado: true,
            enviarInforme: this.data.puedeConsultarEnvioInforme ? this.enviarInforme : false,
        };
        this._dialogRef.close(result);
    }

    cancelar(): void {
        this._dialogRef.close(null);
    }
}
