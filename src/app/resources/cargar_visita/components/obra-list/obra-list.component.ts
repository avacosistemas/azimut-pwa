import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@fwk/core';
import { ObraItem } from '../../models/cargar_visita.model';
import { ObraViewMode } from '../obra-search-panel/obra-search-panel.component';

@Component({
    selector: 'app-obra-list',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatProgressSpinnerModule, TranslatePipe],
    templateUrl: './obra-list.component.html',
})
export class ObraListComponent {
    @Input() obras: ObraItem[] = [];
    @Input() viewMode: ObraViewMode = 'cards';
    @Input() obraSeleccionadaId: number | null = null;
    @Input() loading = false;

    @Output() selectObra = new EventEmitter<ObraItem>();

    onSelect(obra: ObraItem): void {
        this.selectObra.emit(obra);
    }
}
