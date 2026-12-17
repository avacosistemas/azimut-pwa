import { AfterViewInit, Component, ElementRef, Inject, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { DialogService, I18nService, TranslatePipe } from '@fwk/core';
import { ObservacionImagen } from '../../../models/cargar_visita.model';
import { loadImageElement, optimizeImageSource } from '../image-optimizer.util';

export type EditorTool = 'draw' | 'circle' | 'arrow' | 'crop';

export interface FotoEditorDialogData {
    imagen: ObservacionImagen;
}

interface Point {
    x: number;
    y: number;
}

interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
}

@Component({
    selector: 'app-foto-editor-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatTooltipModule,
        MatProgressSpinnerModule,
        MatMenuModule,
        TranslatePipe,
    ],
    templateUrl: './foto-editor-dialog.component.html',
})
export class FotoEditorDialogComponent implements AfterViewInit {
    @ViewChild('editorCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

    private _dialogRef = inject(MatDialogRef<FotoEditorDialogComponent>);
    private _dialogService = inject(DialogService);
    private _i18n = inject(I18nService);

    activeTool: EditorTool = 'draw';
    selectedColor = '#ef4444';
    strokeScale: 'thin' | 'medium' | 'thick' = 'medium';

    readonly colores: { hex: string; labelKey: string }[] = [
        { hex: '#ef4444', labelKey: 'cv_editor_color_rojo' },
        { hex: '#EF7D0A', labelKey: 'cv_editor_color_naranja' },
        { hex: '#facc15', labelKey: 'cv_editor_color_amarillo' },
        { hex: '#22c55e', labelKey: 'cv_editor_color_verde' },
        { hex: '#ffffff', labelKey: 'cv_editor_color_blanco' },
    ];

    guardando = false;
    cropRect: Rect | null = null;

    private history: string[] = [];
    private originalDataUrl = '';
    private isPointerDown = false;
    private startPoint: Point = { x: 0, y: 0 };
    private baseSnapshotImage: HTMLImageElement | null = null;

    constructor(@Inject(MAT_DIALOG_DATA) public data: FotoEditorDialogData) {
        this.originalDataUrl = data.imagen.dataUrl;
    }

    async ngAfterViewInit(): Promise<void> {
        await this.renderDataUrlToCanvas(this.originalDataUrl, true);
    }

    get canUndo(): boolean {
        return this.history.length > 1;
    }

    get activeToolLabelKey(): string {
        switch (this.activeTool) {
            case 'circle':
                return 'cv_editor_tool_circulo';
            case 'arrow':
                return 'cv_editor_tool_flecha';
            case 'crop':
                return 'cv_editor_tool_recortar';
            default:
                return 'cv_editor_tool_trazo';
        }
    }

    get activeToolIcon(): string {
        switch (this.activeTool) {
            case 'circle':
                return 'heroicons_outline:stop-circle';
            case 'arrow':
                return 'heroicons_outline:arrow-up-right';
            case 'crop':
                return 'heroicons_outline:scissors';
            default:
                return 'heroicons_outline:pencil';
        }
    }

    get strokeLabelKey(): string {
        switch (this.strokeScale) {
            case 'thin':
                return 'cv_editor_grosor_fino';
            case 'thick':
                return 'cv_editor_grosor_grueso';
            default:
                return 'cv_editor_grosor_medio';
        }
    }

    setTool(tool: EditorTool): void {
        if (this.activeTool === 'crop' && tool !== 'crop' && this.cropRect) {
            this.cancelarRecorte();
        }
        this.activeTool = tool;
    }

    private getEffectiveLineWidth(): number {
        const canvas = this.canvasRef?.nativeElement;
        const baseDim = canvas ? Math.max(canvas.width, canvas.height) : 1200;
        const factor = this.strokeScale === 'thin' ? 0.004 : this.strokeScale === 'thick' ? 0.011 : 0.007;
        return Math.max(3, Math.round(baseDim * factor));
    }

    private async renderDataUrlToCanvas(dataUrl: string, pushHistory: boolean): Promise<void> {
        const canvas = this.canvasRef?.nativeElement;
        if (!canvas) {
            return;
        }
        const img = await loadImageElement(dataUrl);
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        if (pushHistory) {
            this.history.push(canvas.toDataURL('image/jpeg', 0.92));
            if (this.history.length > 15) {
                this.history.shift();
            }
        }
    }

    private getCanvasPoint(event: PointerEvent): Point {
        const canvas = this.canvasRef.nativeElement;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: Math.max(0, Math.min(canvas.width, (event.clientX - rect.left) * scaleX)),
            y: Math.max(0, Math.min(canvas.height, (event.clientY - rect.top) * scaleY)),
        };
    }

    async onPointerDown(event: PointerEvent): Promise<void> {
        if (this.guardando) {
            return;
        }
        event.preventDefault();
        const canvas = this.canvasRef.nativeElement;
        canvas.setPointerCapture(event.pointerId);

        this.isPointerDown = true;
        this.startPoint = this.getCanvasPoint(event);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        if (this.activeTool === 'draw') {
            ctx.save();
            ctx.strokeStyle = this.selectedColor;
            ctx.lineWidth = this.getEffectiveLineWidth();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(this.startPoint.x, this.startPoint.y);
            ctx.lineTo(this.startPoint.x + 0.1, this.startPoint.y + 0.1);
            ctx.stroke();
            ctx.restore();
        } else {
            const currentUrl = this.history[this.history.length - 1] || canvas.toDataURL('image/jpeg', 0.92);
            this.baseSnapshotImage = await loadImageElement(currentUrl);
            if (this.activeTool === 'crop') {
                this.cropRect = { x: this.startPoint.x, y: this.startPoint.y, w: 0, h: 0 };
            }
        }
    }

    onPointerMove(event: PointerEvent): void {
        if (!this.isPointerDown) {
            return;
        }
        event.preventDefault();
        const canvas = this.canvasRef.nativeElement;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        const current = this.getCanvasPoint(event);

        if (this.activeTool === 'draw') {
            ctx.save();
            ctx.strokeStyle = this.selectedColor;
            ctx.lineWidth = this.getEffectiveLineWidth();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(this.startPoint.x, this.startPoint.y);
            ctx.lineTo(current.x, current.y);
            ctx.stroke();
            ctx.restore();
            this.startPoint = current;
            return;
        }

        if (!this.baseSnapshotImage) {
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(this.baseSnapshotImage, 0, 0, canvas.width, canvas.height);

        if (this.activeTool === 'circle') {
            this.drawEllipse(ctx, this.startPoint, current);
        } else if (this.activeTool === 'arrow') {
            this.drawArrow(ctx, this.startPoint, current);
        } else if (this.activeTool === 'crop') {
            const x = Math.min(this.startPoint.x, current.x);
            const y = Math.min(this.startPoint.y, current.y);
            const w = Math.abs(current.x - this.startPoint.x);
            const h = Math.abs(current.y - this.startPoint.y);
            this.cropRect = { x, y, w, h };
            this.drawCropOverlay(ctx, canvas.width, canvas.height, this.cropRect);
        }
    }

    onPointerUp(event: PointerEvent): void {
        if (!this.isPointerDown) {
            return;
        }
        event.preventDefault();
        this.isPointerDown = false;

        const canvas = this.canvasRef.nativeElement;
        if (canvas.hasPointerCapture(event.pointerId)) {
            canvas.releasePointerCapture(event.pointerId);
        }

        if (this.activeTool === 'crop') {
            if (this.cropRect && (this.cropRect.w < 20 || this.cropRect.h < 20)) {
                this.cancelarRecorte();
            }
            return;
        }

        this.history.push(canvas.toDataURL('image/jpeg', 0.92));
        if (this.history.length > 15) {
            this.history.shift();
        }
        this.baseSnapshotImage = null;
    }

    private drawEllipse(ctx: CanvasRenderingContext2D, from: Point, to: Point): void {
        const cx = (from.x + to.x) / 2;
        const cy = (from.y + to.y) / 2;
        const rx = Math.abs(to.x - from.x) / 2;
        const ry = Math.abs(to.y - from.y) / 2;
        if (rx < 2 && ry < 2) {
            return;
        }
        ctx.save();
        ctx.strokeStyle = this.selectedColor;
        ctx.lineWidth = this.getEffectiveLineWidth();
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    private drawArrow(ctx: CanvasRenderingContext2D, from: Point, to: Point): void {
        const lineWidth = this.getEffectiveLineWidth();
        const headLength = lineWidth * 4.5;
        const angle = Math.atan2(to.y - from.y, to.x - from.x);

        ctx.save();
        ctx.strokeStyle = this.selectedColor;
        ctx.fillStyle = this.selectedColor;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(to.x, to.y);
        ctx.lineTo(to.x - headLength * Math.cos(angle - Math.PI / 6), to.y - headLength * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(to.x - headLength * Math.cos(angle + Math.PI / 6), to.y - headLength * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    private drawCropOverlay(ctx: CanvasRenderingContext2D, cw: number, ch: number, rect: Rect): void {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.fillRect(0, 0, cw, rect.y);
        ctx.fillRect(0, rect.y + rect.h, cw, ch - (rect.y + rect.h));
        ctx.fillRect(0, rect.y, rect.x, rect.h);
        ctx.fillRect(rect.x + rect.w, rect.y, cw - (rect.x + rect.w), rect.h);

        ctx.strokeStyle = '#EF7D0A';
        ctx.lineWidth = Math.max(3, Math.round(Math.max(cw, ch) * 0.004));
        ctx.setLineDash([12, 8]);
        ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
        ctx.restore();
    }

    async aplicarRecorte(): Promise<void> {
        if (!this.cropRect || !this.baseSnapshotImage) {
            return;
        }
        const { x, y, w, h } = this.cropRect;
        if (w < 20 || h < 20) {
            this.cancelarRecorte();
            return;
        }

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = Math.round(w);
        tempCanvas.height = Math.round(h);
        const tempCtx = tempCanvas.getContext('2d');
        if (!tempCtx) {
            return;
        }

        tempCtx.drawImage(
            this.baseSnapshotImage,
            Math.round(x),
            Math.round(y),
            Math.round(w),
            Math.round(h),
            0,
            0,
            Math.round(w),
            Math.round(h)
        );

        const croppedDataUrl = tempCanvas.toDataURL('image/jpeg', 0.92);
        this.cropRect = null;
        this.baseSnapshotImage = null;
        await this.renderDataUrlToCanvas(croppedDataUrl, true);
        this.activeTool = 'draw';
    }

    async cancelarRecorte(): Promise<void> {
        this.cropRect = null;
        this.baseSnapshotImage = null;
        const last = this.history[this.history.length - 1];
        if (last) {
            await this.renderDataUrlToCanvas(last, false);
        }
    }

    async rotar(grados: 90 | -90): Promise<void> {
        if (this.cropRect) {
            await this.cancelarRecorte();
        }
        const last = this.history[this.history.length - 1];
        if (!last) {
            return;
        }
        const img = await loadImageElement(last);
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = img.naturalHeight || img.height;
        tempCanvas.height = img.naturalWidth || img.width;

        const ctx = tempCanvas.getContext('2d');
        if (!ctx) {
            return;
        }

        ctx.translate(tempCanvas.width / 2, tempCanvas.height / 2);
        ctx.rotate((grados * Math.PI) / 180);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        const rotatedDataUrl = tempCanvas.toDataURL('image/jpeg', 0.92);
        await this.renderDataUrlToCanvas(rotatedDataUrl, true);
    }

    async deshacer(): Promise<void> {
        if (this.cropRect) {
            await this.cancelarRecorte();
            return;
        }
        if (this.history.length <= 1) {
            return;
        }
        this.history.pop();
        const prev = this.history[this.history.length - 1];
        await this.renderDataUrlToCanvas(prev, false);
    }

    restablecer(): void {
        this._dialogService.showQuestionModal({
            title: this._i18n.translate('cv_editor_restablecer_titulo', 'cargar_visita'),
            message: this._i18n.translate('cv_editor_restablecer_mensaje', 'cargar_visita'),
            icon: {
                show: true,
                name: 'heroicons_outline:arrow-path',
                color: 'warn',
            },
            actions: {
                confirm: {
                    show: true,
                    label: this._i18n.translate('cv_editor_restablecer_btn', 'cargar_visita'),
                    color: 'warn',
                },
                cancel: {
                    show: true,
                    label: this._i18n.translate('cv_cancelar', 'cargar_visita'),
                },
            },
            onSubmit: () => {
                this.cropRect = null;
                this.baseSnapshotImage = null;
                this.history = [];
                this.renderDataUrlToCanvas(this.originalDataUrl, true);
            },
        });
    }

    async guardar(): Promise<void> {
        if (this.guardando) {
            return;
        }
        if (this.cropRect) {
            await this.cancelarRecorte();
        }

        this.guardando = true;
        try {
            const canvas = this.canvasRef.nativeElement;
            const rawDataUrl = canvas.toDataURL('image/jpeg', 0.92);
            const optimized = await optimizeImageSource(rawDataUrl);

            const updatedImage: ObservacionImagen = {
                ...this.data.imagen,
                dataUrl: optimized.dataUrl,
                width: optimized.width,
                height: optimized.height,
                sizeBytes: optimized.sizeBytes,
            };
            this._dialogRef.close(updatedImage);
        } finally {
            this.guardando = false;
        }
    }

    cancelar(): void {
        this._dialogRef.close(null);
    }
}
