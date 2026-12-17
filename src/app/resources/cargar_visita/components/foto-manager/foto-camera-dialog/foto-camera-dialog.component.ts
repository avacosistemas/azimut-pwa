import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { I18nService, TranslatePipe } from '@fwk/core';

@Component({
    selector: 'app-foto-camera-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, TranslatePipe],
    templateUrl: './foto-camera-dialog.component.html',
})
export class FotoCameraDialogComponent implements OnInit, OnDestroy {
    @ViewChild('videoEl') videoRef!: ElementRef<HTMLVideoElement>;

    private _dialogRef = inject(MatDialogRef<FotoCameraDialogComponent>);
    private _i18n = inject(I18nService);

    private stream: MediaStream | null = null;
    facingMode: 'environment' | 'user' = 'environment';
    iniciando = true;
    errorPermiso: string | null = null;

    ngOnInit(): void {
        this.iniciarCamara();
    }

    ngOnDestroy(): void {
        this.detenerStream();
    }

    async iniciarCamara(): Promise<void> {
        this.iniciando = true;
        this.errorPermiso = null;
        this.detenerStream();

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            this.iniciando = false;
            this.errorPermiso = this._i18n.translate('cv_camara_error_https', 'cargar_visita');
            return;
        }

        try {
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: { ideal: this.facingMode },
                    width: { ideal: 1920 },
                    height: { ideal: 1080 },
                },
                audio: false,
            });

            this.iniciando = false;
            setTimeout(() => {
                if (this.videoRef?.nativeElement && this.stream) {
                    this.videoRef.nativeElement.srcObject = this.stream;
                    this.videoRef.nativeElement.play().catch(() => {});
                }
            }, 0);
        } catch (err: any) {
            this.iniciando = false;
            if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
                this.errorPermiso = this._i18n.translate('cv_camara_error_denegado', 'cargar_visita');
            } else if (err?.name === 'NotFoundError') {
                this.errorPermiso = this._i18n.translate('cv_camara_error_no_encontrada', 'cargar_visita');
            } else {
                this.errorPermiso = this._i18n.translate('cv_camara_error_generico', 'cargar_visita');
            }
        }
    }

    cambiarCamara(): void {
        this.facingMode = this.facingMode === 'environment' ? 'user' : 'environment';
        this.iniciarCamara();
    }

    capturar(): void {
        const video = this.videoRef?.nativeElement;
        if (!video || !video.videoWidth || !video.videoHeight) {
            return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

        this.detenerStream();
        this._dialogRef.close({ dataUrl });
    }

    usarFallbackNativo(): void {
        this.detenerStream();
        this._dialogRef.close({ useNativeCapture: true });
    }

    cancelar(): void {
        this.detenerStream();
        this._dialogRef.close(null);
    }

    private detenerStream(): void {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
    }
}
