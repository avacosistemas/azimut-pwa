import { Component, EventEmitter, Input, Output, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatExpansionModule } from '@angular/material/expansion';
import { TranslatePipe } from '@fwk/core';

export type ObraViewMode = 'cards' | 'list';
export type ObraOrderBy = 'default' | 'nombreAsc' | 'nombreDesc' | 'ultimaVisitaDesc' | 'codigoAsc';

@Component({
    selector: 'app-obra-search-panel',
    templateUrl: './obra-search-panel.component.html',
    standalone: true,
    encapsulation: ViewEncapsulation.None,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatIconModule,
        MatSelectModule,
        MatInputModule,
        MatFormFieldModule,
        MatTooltipModule,
        MatExpansionModule,
        TranslatePipe,
    ],
})
export class ObraSearchPanelComponent {
    @Input() clientes: string[] = [];
    @Input() selectedCliente = 'todos';
    @Input() orderBy: ObraOrderBy = 'default';
    @Input() searchQuery = '';
    @Input() viewMode: ObraViewMode = 'cards';
    @Input() totalResultados = 0;

    @Output() selectedClienteChange = new EventEmitter<string>();
    @Output() orderByChange = new EventEmitter<ObraOrderBy>();
    @Output() searchQueryChange = new EventEmitter<string>();
    @Output() viewModeChange = new EventEmitter<ObraViewMode>();
    @Output() clearSearch = new EventEmitter<void>();

    onClienteSelect(val: string): void {
        this.selectedCliente = val;
        this.selectedClienteChange.emit(val);
    }

    onOrderSelect(val: ObraOrderBy): void {
        this.orderBy = val;
        this.orderByChange.emit(val);
    }

    onQueryInput(val: string): void {
        this.searchQuery = val;
        this.searchQueryChange.emit(val);
    }

    toggleViewMode(mode: ObraViewMode): void {
        this.viewMode = mode;
        this.viewModeChange.emit(mode);
    }

    onClearClick(): void {
        this.clearSearch.emit();
    }
}
