/**
 * canvas-draw.js
 * --------------
 * Mengelola canvas overlay untuk menggambar pola pixel.
 *
 * - Canvas overlay beresolusi sama dengan gambar (1 canvas pixel = 1 image pixel).
 * - Setiap pixel yang tersentuh kuas disimpan sebagai index linear (y * width + x).
 * - Index inilah yang dipakai stego.js untuk menyisipkan bit dan membuat password.
 *
 * Diekspos sebagai window.CanvasDrawing.
 */
(function (global) {
  'use strict';

  class CanvasDrawing {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {function(number): void} onChange dipanggil saat jumlah pixel berubah
     */
    constructor(canvas, onChange) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.onChange = typeof onChange === 'function' ? onChange : function () {};

      this.width = 0;
      this.height = 0;
      this.brushRadius = 1;
      this.pixels = new Set();
      this.isDrawing = false;
      this.lastPoint = null;

      this._onPointerDown = this._onPointerDown.bind(this);
      this._onPointerMove = this._onPointerMove.bind(this);
      this._onPointerUp = this._onPointerUp.bind(this);

      canvas.addEventListener('pointerdown', this._onPointerDown);
      canvas.addEventListener('pointermove', this._onPointerMove);
      global.addEventListener('pointerup', this._onPointerUp);
      global.addEventListener('pointercancel', this._onPointerUp);
    }

    /** Atur ukuran internal canvas dan reset pola. */
    setImageSize(width, height) {
      this.width = width;
      this.height = height;
      this.canvas.width = width;
      this.canvas.height = height;
      this.brushRadius = Math.max(2, Math.round(Math.max(width, height) / 250));
      this.clear();
    }

    /** Hapus seluruh pola. */
    clear() {
      this.pixels.clear();
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.onChange(0);
    }

    /** Daftar index pixel terpilih, terurut ascending (deterministik). */
    getPixels() {
      return Array.from(this.pixels).sort((a, b) => a - b);
    }

    /** Konversi posisi pointer ke koordinat canvas (bisa di-scale oleh CSS). */
    _toCanvasPoint(event) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = rect.width ? this.canvas.width / rect.width : 1;
      const scaleY = rect.height ? this.canvas.height / rect.height : 1;
      return {
        x: Math.floor((event.clientX - rect.left) * scaleX),
        y: Math.floor((event.clientY - rect.top) * scaleY)
      };
    }

    _addDisc(cx, cy) {
      const r = this.brushRadius;
      for (let dy = -r; dy <= r; dy += 1) {
        const y = cy + dy;
        if (y < 0 || y >= this.height) continue;
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy > r * r) continue;
          const x = cx + dx;
          if (x < 0 || x >= this.width) continue;
          this.pixels.add(y * this.width + x);
        }
      }
    }

    _paintSegment(from, to) {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const steps = Math.max(1, Math.max(Math.abs(dx), Math.abs(dy)));

      for (let i = 0; i <= steps; i += 1) {
        this._addDisc(
          Math.round(from.x + (dx * i) / steps),
          Math.round(from.y + (dy * i) / steps)
        );
      }

      const ctx = this.ctx;
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
      ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
      ctx.lineWidth = this.brushRadius * 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(to.x, to.y, this.brushRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    _onPointerDown(event) {
      if (!this.width || !this.height) return;
      event.preventDefault();
      this.isDrawing = true;
      const point = this._toCanvasPoint(event);
      this.lastPoint = point;
      this._addDisc(point.x, point.y);
      const ctx = this.ctx;
      ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
      ctx.beginPath();
      ctx.arc(point.x, point.y, this.brushRadius, 0, Math.PI * 2);
      ctx.fill();
      this.onChange(this.pixels.size);
      this.canvas.setPointerCapture(event.pointerId);
    }

    _onPointerMove(event) {
      if (!this.isDrawing) return;
      event.preventDefault();
      const point = this._toCanvasPoint(event);
      this._paintSegment(this.lastPoint, point);
      this.lastPoint = point;
      this.onChange(this.pixels.size);
    }

    _onPointerUp() {
      if (!this.isDrawing) return;
      this.isDrawing = false;
      this.lastPoint = null;
      this.onChange(this.pixels.size);
    }
  }

  global.CanvasDrawing = CanvasDrawing;
})(window);
