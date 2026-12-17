import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DialogService, I18nService, NotificationService, TranslatePipe } from '@fwk/core';
import { ObservacionImagen } from '../../models/cargar_visita.model';
import { formatFileSize, optimizeImageSource } from './image-optimizer.util';
import { FotoEditorDialogComponent } from './foto-editor-dialog/foto-editor-dialog.component';
import {
    FotoLightboxDialogComponent,
    FotoLightboxDialogResult,
} from './foto-lightbox-dialog/foto-lightbox-dialog.component';
import { FotoCameraDialogComponent } from './foto-camera-dialog/foto-camera-dialog.component';

@Component({
    selector: 'app-foto-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatTooltipModule,
        MatProgressSpinnerModule,
        MatDialogModule,
        TranslatePipe,
    ],
    templateUrl: './foto-manager.component.html',
})
export class FotoManagerComponent {
    @ViewChild('galleryInput') galleryInputRef!: ElementRef<HTMLInputElement>;
    @ViewChild('cameraCaptureInput') cameraCaptureInputRef!: ElementRef<HTMLInputElement>;

    @Input() label = '';
    @Input() imagenes: ObservacionImagen[] = [];
    @Input() readonly = false;

    @Output() imagenesChange = new EventEmitter<ObservacionImagen[]>();
    @Output() procesandoChange = new EventEmitter<boolean>();

    private _dialog = inject(MatDialog);
    private _dialogService = inject(DialogService);
    private _notificationService = inject(NotificationService);
    private _i18n = inject(I18nService);

    private t(key: string, params?: Record<string, string>): string {
        let text = this._i18n.translate(key, 'cargar_visita');
        if (params) {
            Object.entries(params).forEach(([k, v]) => {
                text = text.replace(new RegExp(`{{${k}}}`, 'g'), v);
            });
        }
        return text;
    }

    procesando = false;
    isDragging = false;

    formatSize(bytes?: number): string {
        return formatFileSize(bytes);
    }

    abrirGaleria(): void {
        if (this.procesando || this.readonly) {
            return;
        }
        this.galleryInputRef.nativeElement.value = '';
        this.galleryInputRef.nativeElement.click();
    }

    abrirCamara(): void {
        if (this.procesando || this.readonly) {
            return;
        }

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            this.abrirCamaraNativa();
            return;
        }

        const dialogRef = this._dialog.open(FotoCameraDialogComponent, {
            width: '680px',
            maxWidth: '100vw',
            disableClose: true,
            panelClass: ['control-mat-dialog', 'fullscreen-mobile-dialog'],
        });

        dialogRef.afterClosed().subscribe(async (result: { dataUrl?: string; useNativeCapture?: boolean } | null) => {
            if (!result) {
                return;
            }
            if (result.useNativeCapture) {
                this.abrirCamaraNativa();
                return;
            }
            if (result.dataUrl) {
                await this.agregarDesdeDataUrl(result.dataUrl, `foto_${Date.now()}.jpg`);
            }
        });
    }

    private abrirCamaraNativa(): void {
        this.cameraCaptureInputRef.nativeElement.value = '';
        this.cameraCaptureInputRef.nativeElement.click();
    }

    async onFileInputChange(event: Event): Promise<void> {
        const input = event.target as HTMLInputElement;
        if (!input.files || input.files.length === 0) {
            return;
        }
        await this.procesarArchivos(Array.from(input.files));
        input.value = '';
    }

    onDragOver(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        if (!this.procesando && !this.readonly) {
            this.isDragging = true;
        }
    }

    onDragLeave(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.isDragging = false;
    }

    async onDrop(event: DragEvent): Promise<void> {
        event.preventDefault();
        event.stopPropagation();
        this.isDragging = false;
        if (this.procesando || this.readonly) {
            return;
        }
        const files = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : [];
        if (files.length > 0) {
            await this.procesarArchivos(files);
        }
    }

    private async procesarArchivos(files: File[]): Promise<void> {
        const imageFiles = files.filter(f => f.type.startsWith('image/'));
        if (imageFiles.length === 0) {
            this._notificationService.notifyError(this.t('cv_foto_error_solo_imagenes'));
            return;
        }

        this.setProcesando(true);
        const nuevas: ObservacionImagen[] = [];

        try {
            for (const file of imageFiles) {
                const optimized = await optimizeImageSource(file);
                nuevas.push({
                    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                    nombre: file.name,
                    dataUrl: optimized.dataUrl,
                    width: optimized.width,
                    height: optimized.height,
                    sizeBytes: optimized.sizeBytes,
                });
            }

            if (nuevas.length > 0) {
                this.imagenes = [...this.imagenes, ...nuevas];
                this.imagenesChange.emit(this.imagenes);
            }
        } catch (err) {
            console.error('Error procesando imágenes:', err);
            this._notificationService.notifyError(this.t('cv_foto_error_procesar'));
        } finally {
            this.setProcesando(false);
        }
    }

    private async agregarDesdeDataUrl(dataUrl: string, nombre: string): Promise<void> {
        this.setProcesando(true);
        try {
            const optimized = await optimizeImageSource(dataUrl);
            const nueva: ObservacionImagen = {
                id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                nombre,
                dataUrl: optimized.dataUrl,
                width: optimized.width,
                height: optimized.height,
                sizeBytes: optimized.sizeBytes,
            };
            this.imagenes = [...this.imagenes, nueva];
            this.imagenesChange.emit(this.imagenes);
        } catch (err) {
            console.error('Error optimizando foto de cámara:', err);
            this._notificationService.notifyError(this.t('cv_foto_error_camara'));
        } finally {
            this.setProcesando(false);
        }
    }

    abrirLightbox(index: number): void {
        if (!this.imagenes.length) {
            return;
        }
        const dialogRef = this._dialog.open(FotoLightboxDialogComponent, {
            width: '96vw',
            maxWidth: '1100px',
            panelClass: ['control-mat-dialog', 'fullscreen-mobile-dialog'],
            data: {
                imagenes: this.imagenes,
                initialIndex: index,
                allowEdit: !this.readonly,
            },
        });

        dialogRef.afterClosed().subscribe((result: FotoLightboxDialogResult | null) => {
            if (result?.action === 'edit') {
                this.editarImagen(result.index);
            }
        });
    }

    editarImagen(index: number): void {
        if (this.readonly) {
            return;
        }
        const target = this.imagenes[index];
        if (!target) {
            return;
        }

        const dialogRef = this._dialog.open(FotoEditorDialogComponent, {
            width: '96vw',
            maxWidth: '1040px',
            disableClose: true,
            panelClass: ['control-mat-dialog', 'fullscreen-mobile-dialog'],
            data: { imagen: target },
        });

        dialogRef.afterClosed().subscribe((updated: ObservacionImagen | null) => {
            if (!updated) {
                return;
            }
            const nextList = [...this.imagenes];
            nextList[index] = updated;
            this.imagenes = nextList;
            this.imagenesChange.emit(this.imagenes);
        });
    }

    eliminarImagen(index: number): void {
        if (this.readonly) {
            return;
        }
        const target = this.imagenes[index];
        if (!target) {
            return;
        }

        this._dialogService.showQuestionModal({
            title: this.t('cv_foto_eliminar_titulo'),
            message: this.t('cv_foto_eliminar_mensaje', { nombre: target.nombre }),
            icon: {
                show: true,
                name: 'heroicons_outline:trash',
                color: 'warn',
            },
            actions: {
                confirm: {
                    show: true,
                    label: this.t('cv_eliminar'),
                    color: 'warn',
                },
                cancel: {
                    show: true,
                    label: this.t('cv_cancelar'),
                },
            },
            onSubmit: () => {
                this.imagenes = this.imagenes.filter((_, i) => i !== index);
                this.imagenesChange.emit(this.imagenes);
            },
        });
    }

    private setProcesando(value: boolean): void {
        this.procesando = value;
        this.procesandoChange.emit(value);
    }
}
