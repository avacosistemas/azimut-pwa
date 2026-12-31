import { Component, ViewEncapsulation, ChangeDetectionStrategy, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { User, UserService, I18nService, TranslatePipe } from '@fwk/core';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CargarVisitaService } from '../../resources/cargar_visita/service/cargar_visita.service';
import { ObraItem } from '../../resources/cargar_visita/models/cargar_visita.model';

@Component({
    selector: 'welcome',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
        TranslatePipe,
    ],
    templateUrl: './welcome.component.html',
    styleUrls: ['./welcome.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomeComponent implements OnInit {
    user$: Observable<User>;
    currentUser: User | null = null;
    obras: ObraItem[] = [];
    cargandoObras = true;
    appName = 'AZIMUT';
    appLogo = 'assets/images/logo/logo-azimut-sm.svg';

    private _userService = inject(UserService);
    private _i18nService = inject(I18nService);
    private _visitaService = inject(CargarVisitaService);
    private _router = inject(Router);
    private _cdr = inject(ChangeDetectorRef);

    constructor() {
        this.user$ = this._userService.user$;
    }

    ngOnInit(): void {
        this.user$.subscribe(u => {
            this.currentUser = u;
            this._cdr.markForCheck();
        });

        this.cargarObras();
    }

    private cargarObras(): void {
        this.cargandoObras = true;
        this._visitaService.getObras().subscribe({
            next: obras => {
                this.obras = obras ?? [];
                this.cargandoObras = false;

                if (this.obras.length === 1) {
                    this.abrirObra(this.obras[0]);
                    return;
                }

                this._cdr.markForCheck();
            },
            error: err => {
                console.error('Error cargando obras en inicio:', err);
                this.obras = [];
                this.cargandoObras = false;
                this._cdr.markForCheck();
            },
        });
    }

    abrirObra(obra: ObraItem): void {
        this._router.navigate(['/cargar-visita'], {
            queryParams: { obraId: obra.id },
        });
    }

    trackByObraId(_index: number, obra: ObraItem): number {
        return obra.id;
    }

    get timeGreeting(): string {
        let hour: number;
        try {
            const formatter = new Intl.DateTimeFormat('es-AR', {
                timeZone: 'America/Argentina/Buenos_Aires',
                hour: 'numeric',
                hour12: false,
            });
            hour = parseInt(formatter.format(new Date()), 10);
        } catch {
            hour = new Date().getHours();
        }

        if (hour >= 5 && hour < 12) return this._i18nService.translate('welcome_greeting_morning');
        if (hour >= 12 && hour < 20) return this._i18nService.translate('welcome_greeting_afternoon');
        return this._i18nService.translate('welcome_greeting_night');
    }

    get userName(): string {
        if (!this.currentUser) return '';
        return this.currentUser.name || this.currentUser.username || this.currentUser.user || '';
    }

    get userRole(): string {
        if (!this.currentUser) return '';
        const permisos = this.currentUser.permisos || [];
        if (permisos.includes('ADMIN') || permisos.some(p => p.includes('USUARIOS'))) {
            return this._i18nService.translate('welcome_role_admin');
        }
        return this._i18nService.translate('welcome_role_user');
    }

    get bannerSubtitle(): string {
        return this._i18nService.translate('welcome_banner_subtitle');
    }
}
