import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DynamicField, DynamicFormComponent, I18nService, TranslatePipe } from '@fwk/core';

@Component({
    selector: 'app-visita-cabecera-card',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
        DynamicFormComponent,
        TranslatePipe,
    ],
    templateUrl: './visita-cabecera-card.component.html',
})
export class VisitaCabeceraCardComponent implements OnChanges {
    private _i18n = inject(I18nService);

    @Input() condicionesClimaticas = '';
    @Input() observacionesGenerales = '';
    @Input() guardandoClima = false;
    @Input() guardandoObsGeneral = false;

    @Output() guardarClima = new EventEmitter<string>();
    @Output() editarObsGeneral = new EventEmitter<void>();

    mostrarClimaPersonalizado = false;
    climaPersonalizadoForm = new FormGroup({});
    climaPersonalizadoEntity: Record<string, any> = { condicionesClimaticas: '' };

    readonly climaPersonalizadoFields: DynamicField<any>[] = [
        {
            key: 'condicionesClimaticas',
            labelKey: 'cv_clima_personalizada_label',
            label: this._i18n.translate('cv_clima_personalizada_label', 'cargar_visita'),
            controlType: 'textbox',
            required: true,
            colSpan: 4,
        },
    ];

    readonly opcionesClimaKeys: string[] = [
        'cv_clima_soleado',
        'cv_clima_parcialmente_nublado',
        'cv_clima_nublado',
        'cv_clima_lluvia_leve',
        'cv_clima_lluvia_intensa',
        'cv_clima_ventoso',
    ];

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['condicionesClimaticas'] && !this.guardandoClima) {
            this.mostrarClimaPersonalizado = false;
        }
    }

    get opcionesClima(): string[] {
        return this.opcionesClimaKeys.map(k => this._i18n.translate(k, 'cargar_visita'));
    }

    get climaActual(): string {
        return this.condicionesClimaticas?.trim() ?? '';
    }

    get esClimaPersonalizado(): boolean {
        return !!this.climaActual && !this.opcionesClima.includes(this.climaActual);
    }

    seleccionarClima(clima: string): void {
        if (this.guardandoClima) {
            return;
        }
        this.mostrarClimaPersonalizado = false;
        this.guardarClima.emit(clima);
    }

    abrirClimaPersonalizado(): void {
        this.climaPersonalizadoForm = new FormGroup({});
        this.climaPersonalizadoEntity = {
            condicionesClimaticas: this.esClimaPersonalizado ? this.climaActual : '',
        };
        this.mostrarClimaPersonalizado = true;
    }

    cancelarClimaPersonalizado(): void {
        this.mostrarClimaPersonalizado = false;
    }

    guardarClimaPersonalizado(): void {
        const subForm = this.climaPersonalizadoForm.get(DynamicFormComponent.subFormName) as FormGroup | null;
        if (!subForm) {
            return;
        }
        if (subForm.invalid) {
            subForm.markAllAsTouched();
            return;
        }
        const valor = String(subForm.get('condicionesClimaticas')?.value ?? '').trim();
        if (!valor) {
            return;
        }
        this.guardarClima.emit(valor);
    }
}
