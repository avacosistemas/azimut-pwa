import { Component, HostListener, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslatePipe } from '@fwk/core';
import { ObservacionImagen } from '../../../models/cargar_visita.model';
import { formatFileSize } from '../image-optimizer.util';

export interface FotoLightboxDialogData {
    imagenes: ObservacionImagen[];
    initialIndex: number;
    allowEdit?: boolean;
}

export interface FotoLightboxDialogResult {
    action: 'edit';
    index: number;
}

@Component({
    selector: 'app-foto-lightbox-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatTooltipModule, TranslatePipe],
    templateUrl: './foto-lightbox-dialog.component.html',
})
export class FotoLightboxDialogComponent {
    private _dialogRef = inject(MatDialogRef<FotoLightboxDialogComponent>);

    currentIndex = 0;
    zoom = 1;
    panX = 0;
    panY = 0;
    isGesturing = false;
    isMouseDragging = false;

    private pinchStartDistance = 0;
    private pinchStartZoom = 1;
    private panStartX = 0;
    private panStartY = 0;
    private panOriginX = 0;
    private panOriginY = 0;
    private lastTapTimestamp = 0;

    constructor(@Inject(MAT_DIALOG_DATA) public data: FotoLightboxDialogData) {
        this.currentIndex = Math.max(0, Math.min(data.initialIndex ?? 0, data.imagenes.length - 1));
    }

    get currentImage(): ObservacionImagen {
        return this.data.imagenes[this.currentIndex];
    }

    formatSize(bytes?: number): string {
        return formatFileSize(bytes);
    }

    prev(): void {
        this.resetZoom();
        this.currentIndex = (this.currentIndex - 1 + this.data.imagenes.length) % this.data.imagenes.length;
    }

    next(): void {
        this.resetZoom();
        this.currentIndex = (this.currentIndex + 1) % this.data.imagenes.length;
    }

    selectIndex(idx: number): void {
        this.resetZoom();
        this.currentIndex = idx;
    }

    zoomIn(): void {
        this.zoom = Math.min(4, Number((this.zoom + 0.5).toFixed(2)));
    }

    zoomOut(): void {
        this.zoom = Math.max(1, Number((this.zoom - 0.5).toFixed(2)));
        if (this.zoom <= 1) {
            this.panX = 0;
            this.panY = 0;
        }
    }

    resetZoom(): void {
        this.zoom = 1;
        this.panX = 0;
        this.panY = 0;
    }

    toggleDoubleTapZoom(): void {
        if (this.zoom > 1.2) {
            this.resetZoom();
        } else {
            this.zoom = 2.5;
        }
    }

    private getTouchDistance(t1: Touch, t2: Touch): number {
        const dx = t2.clientX - t1.clientX;
        const dy = t2.clientY - t1.clientY;
        return Math.hypot(dx, dy);
    }

    onTouchStart(event: TouchEvent): void {
        if (event.touches.length === 2) {
            event.preventDefault();
            this.isGesturing = true;
            this.pinchStartDistance = this.getTouchDistance(event.touches[0], event.touches[1]);
            this.pinchStartZoom = this.zoom;
        } else if (event.touches.length === 1) {
            const now = Date.now();
            if (now - this.lastTapTimestamp < 280) {
                event.preventDefault();
                this.toggleDoubleTapZoom();
                this.lastTapTimestamp = 0;
                return;
            }
            this.lastTapTimestamp = now;

            if (this.zoom > 1) {
                event.preventDefault();
                this.isGesturing = true;
                this.panStartX = event.touches[0].clientX;
                this.panStartY = event.touches[0].clientY;
                this.panOriginX = this.panX;
                this.panOriginY = this.panY;
            }
        }
    }

    onTouchMove(event: TouchEvent): void {
        if (event.touches.length === 2 && this.pinchStartDistance > 0) {
            event.preventDefault();
            const currentDistance = this.getTouchDistance(event.touches[0], event.touches[1]);
            const scaleFactor = currentDistance / this.pinchStartDistance;
            const nextZoom = Math.max(1, Math.min(4, this.pinchStartZoom * scaleFactor));
            this.zoom = Number(nextZoom.toFixed(2));
            if (this.zoom <= 1) {
                this.panX = 0;
                this.panY = 0;
            }
        } else if (event.touches.length === 1 && this.isGesturing && this.zoom > 1) {
            event.preventDefault();
            const dx = event.touches[0].clientX - this.panStartX;
            const dy = event.touches[0].clientY - this.panStartY;
            const maxPan = 220 * this.zoom;
            this.panX = Math.max(-maxPan, Math.min(maxPan, this.panOriginX + dx));
            this.panY = Math.max(-maxPan, Math.min(maxPan, this.panOriginY + dy));
        }
    }

    onTouchEnd(event: TouchEvent): void {
        if (event.touches.length < 2) {
            this.pinchStartDistance = 0;
        }
        if (event.touches.length === 0) {
            this.isGesturing = false;
            if (this.zoom <= 1.02) {
                this.resetZoom();
            }
        }
    }

    onWheel(event: WheelEvent): void {
        event.preventDefault();
        const delta = event.deltaY < 0 ? 0.25 : -0.25;
        const nextZoom = Math.max(1, Math.min(4, Number((this.zoom + delta).toFixed(2))));
        this.zoom = nextZoom;
        if (this.zoom <= 1) {
            this.panX = 0;
            this.panY = 0;
        }
    }

    onMouseDown(event: MouseEvent): void {
        if (event.button !== 0 || this.zoom <= 1) {
            return;
        }
        event.preventDefault();
        this.isMouseDragging = true;
        this.isGesturing = true;
        this.panStartX = event.clientX;
        this.panStartY = event.clientY;
        this.panOriginX = this.panX;
        this.panOriginY = this.panY;
    }

    onMouseMove(event: MouseEvent): void {
        if (!this.isMouseDragging || this.zoom <= 1) {
            return;
        }
        event.preventDefault();
        const dx = event.clientX - this.panStartX;
        const dy = event.clientY - this.panStartY;
        const maxPan = 220 * this.zoom;
        this.panX = Math.max(-maxPan, Math.min(maxPan, this.panOriginX + dx));
        this.panY = Math.max(-maxPan, Math.min(maxPan, this.panOriginY + dy));
    }

    @HostListener('document:mouseup')
    onMouseUp(): void {
        if (this.isMouseDragging) {
            this.isMouseDragging = false;
            this.isGesturing = false;
        }
    }

    onEdit(): void {
        const result: FotoLightboxDialogResult = {
            action: 'edit',
            index: this.currentIndex,
        };
        this._dialogRef.close(result);
    }

    close(): void {
        this._dialogRef.close(null);
    }

    @HostListener('document:keydown', ['$event'])
    onKeydown(event: KeyboardEvent): void {
        if (event.key === 'ArrowLeft' && this.data.imagenes.length > 1) {
            this.prev();
        } else if (event.key === 'ArrowRight' && this.data.imagenes.length > 1) {
            this.next();
        } else if (event.key === 'Escape') {
            this.close();
        }
    }
}
