import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@fwk/core';
import { VisitaActiva } from '../../models/cargar_visita.model';

@Component({
    selector: 'app-visita-header',
    standalone: true,
    imports: [CommonModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, TranslatePipe],
    templateUrl: './visita-header.component.html',
})
export class VisitaHeaderComponent {
    @Input({ required: true }) visita!: VisitaActiva;
    @Input() disabled = false;
    @Input() finalizando = false;

    @Output() finalizar = new EventEmitter<void>();
}
