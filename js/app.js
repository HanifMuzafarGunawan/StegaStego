/**
 * app.js
 * ------
 * Orkestrasi UI: tab, upload gambar, gambar pola, enkripsi, dekripsi.
 * Bergantung pada: StegoCrypto, StegoCore, CanvasDrawing.
 */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const el = {
    tabs: Array.from(document.querySelectorAll('.tab-button')),
    panelEncrypt: $('panel-encrypt'),
    panelDecrypt: $('panel-decrypt'),

    encryptImage: $('encryptImage'),
    encryptText: $('encryptText'),
    encryptCanvasWrap: $('encryptCanvasWrap'),
    encryptPlaceholder: $('encryptPlaceholder'),
    encryptPixelInfo: $('encryptPixelInfo'),
    imageCanvas: $('imageCanvas'),
    drawCanvas: $('drawCanvas'),
    clearDraw: $('clearDraw'),
    confirmBtn: $('confirmBtn'),
    encryptStatus: $('encryptStatus'),

    encryptOutput: $('encryptOutput'),
    chiperKeyOut: $('chiperKeyOut'),
    passwordOut: $('passwordOut'),
    copyPasswordBtn: $('copyPasswordBtn'),
    chiperTextOut: $('chiperTextOut'),
    stegoPreviewWrap: $('stegoPreviewWrap'),
    stegoPreview: $('stegoPreview'),
    downloadWrap: $('downloadWrap'),
    downloadLink: $('downloadLink'),

    decryptImage: $('decryptImage'),
    decryptImageInfo: $('decryptImageInfo'),
    decryptPassword: $('decryptPassword'),
    decryptBtn: $('decryptBtn'),
    decryptStatus: $('decryptStatus'),
    decryptOutput: $('decryptOutput'),
    decChiperTextOut: $('decChiperTextOut'),
    plainTextOut: $('plainTextOut')
  };

  const state = {
    drawing: null,
    encryptImageData: null,
    decryptImageData: null,
    stegoUrl: null
  };

  /* ---------------- util ---------------- */

  function setStatus(element, message, type) {
    // Jangan sampai seluruh alur berhenti kalau elemen status sengaja dihapus
    if (!element) return;
    element.textContent = message || '';
    element.classList.remove('is-success', 'is-error', 'is-info');
    if (type) element.classList.add(`is-${type}`);
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = function () {
        URL.revokeObjectURL(url);
        resolve(image);
      };
      image.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('Gambar tidak dapat dibaca.'));
      };
      image.src = url;
    });
  }

  function imageDataFrom(source) {
    const canvas = document.createElement('canvas');
    canvas.width = source.naturalWidth;
    canvas.height = source.naturalHeight;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(source, 0, 0);
    return context.getImageData(0, 0, canvas.width, canvas.height);
  }

  function displayCanvasSize(width, height) {
    const scale = Math.min(1, 640 / width, 420 / height);
    return {
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale))
    };
  }

  /* ---------------- tab ---------------- */

  function initTabs() {
    el.tabs.forEach((button) => {
      button.addEventListener('click', () => {
        const target = button.dataset.tab;
        el.tabs.forEach((tab) => {
          const active = tab === button;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-selected', String(active));
        });
        el.panelEncrypt.hidden = target !== 'encrypt';
        el.panelDecrypt.hidden = target !== 'decrypt';
      });
    });
  }

  /* ---------------- encrypt ---------------- */

  function updateEncryptInfo() {
    if (!state.encryptImageData || !state.drawing) {
      el.encryptPixelInfo.textContent = 'Belum ada gambar dimuat.';
      return;
    }

    const pixelCount = state.drawing.getPixels().length;
    const capacity = StegoCore.capacityFor(pixelCount);
    const textBytes = StegoCrypto.textToBytes(el.encryptText.value).length;
    const neededPixels = StegoCore.pixelsForBytes(textBytes);

    el.encryptPixelInfo.textContent =
      `Pixel terpilih: ${pixelCount} · Kapasitas: ${capacity} byte · ` +
      `Kebutuhan: ${neededPixels} pixel (${textBytes} byte)`;
  }

  async function handleEncryptImage(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    setStatus(el.encryptStatus, 'Memuat gambar...', 'info');
    el.encryptOutput.hidden = true;
    if (state.stegoUrl) {
      URL.revokeObjectURL(state.stegoUrl);
      state.stegoUrl = null;
    }

    try {
      const image = await loadImage(file);
      const width = image.naturalWidth;
      const height = image.naturalHeight;

      const context = el.imageCanvas.getContext('2d');
      el.imageCanvas.width = width;
      el.imageCanvas.height = height;
      context.clearRect(0, 0, width, height);
      context.drawImage(image, 0, 0);
      state.encryptImageData = context.getImageData(0, 0, width, height);

      state.drawing.setImageSize(width, height);
      const display = displayCanvasSize(width, height);
      [el.imageCanvas, el.drawCanvas].forEach((canvas) => {
        canvas.style.width = `${display.width}px`;
        canvas.style.height = `${display.height}px`;
      });

      el.encryptCanvasWrap.hidden = false;
      el.encryptPlaceholder.hidden = true;
      setStatus(el.encryptStatus, `Gambar dimuat (${width}×${height} px). Gambar pola sekarang.`, 'success');
      updateEncryptInfo();
    } catch (error) {
      setStatus(el.encryptStatus, error.message, 'error');
    }
  }

  function showEncryptResult(password, cipherBytes, shift, blob) {
    el.chiperKeyOut.textContent = `${shift} (dari ${state.drawing.getPixels().length} pixel)`;
    // Kompatibel kalau elemen password diedit manual antara <input> dan <code>
    if ('value' in el.passwordOut) {
      el.passwordOut.value = password;
    } else {
      el.passwordOut.textContent = password;
    }
    if (el.copyPasswordBtn) el.copyPasswordBtn.textContent = 'Salin password';
    el.chiperTextOut.textContent = StegoCrypto.toHex(cipherBytes);

    if (state.stegoUrl) URL.revokeObjectURL(state.stegoUrl);
    state.stegoUrl = URL.createObjectURL(blob);
    el.stegoPreview.src = state.stegoUrl;
    el.downloadLink.href = state.stegoUrl;
    el.stegoPreviewWrap.hidden = false;
    el.downloadWrap.hidden = false;
    el.encryptOutput.hidden = false;
  }

  async function copyPassword() {
    const password = 'value' in el.passwordOut ? el.passwordOut.value : el.passwordOut.textContent;
    if (!password || password === '—') {
      setStatus(el.encryptStatus, 'Belum ada password untuk disalin.', 'error');
      return;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(password);
      } else {
        // Fallback untuk file:// atau browser tanpa Clipboard API
        if ('select' in el.passwordOut) {
          el.passwordOut.focus();
          el.passwordOut.select();
        }
        if (!document.execCommand('copy')) {
          throw new Error('Browser menolak penyalinan otomatis.');
        }
      }

      if (el.copyPasswordBtn) el.copyPasswordBtn.textContent = 'Tersalin ✓';
      setStatus(el.encryptStatus, 'Password disalin ke clipboard.', 'success');
      window.setTimeout(() => {
        if (el.copyPasswordBtn) el.copyPasswordBtn.textContent = 'Salin password';
      }, 1500);
    } catch (error) {
      setStatus(
        el.encryptStatus,
        'Gagal menyalin otomatis. Pilih teks di kolom password lalu salin manual (Ctrl+C).',
        'error'
      );
    }
  }

  function handleConfirm() {
    setStatus(el.encryptStatus, '', null);

    if (!state.encryptImageData || !state.drawing) {
      setStatus(el.encryptStatus, 'Muat gambar terlebih dahulu.', 'error');
      return;
    }

    const text = el.encryptText.value;
    if (!text) {
      setStatus(el.encryptStatus, 'Teks tidak boleh kosong.', 'error');
      return;
    }

    const pixels = state.drawing.getPixels();
    if (pixels.length === 0) {
      setStatus(el.encryptStatus, 'Gambar pola pada canvas terlebih dahulu.', 'error');
      return;
    }

    const plainBytes = StegoCrypto.textToBytes(text);
    const shift = pixels.length % 256;
    const cipherBytes = StegoCrypto.encrypt(plainBytes, shift);
    const needed = StegoCore.pixelsForBytes(cipherBytes.length);

    if (needed > pixels.length) {
      setStatus(
        el.encryptStatus,
        `Pixel terpilih kurang. Butuh ${needed} pixel untuk ${cipherBytes.length} byte, tersedia ${pixels.length}.`,
        'error'
      );
      return;
    }

    const width = state.encryptImageData.width;
    const height = state.encryptImageData.height;
    const working = new ImageData(
      new Uint8ClampedArray(state.encryptImageData.data),
      width,
      height
    );

    const result = StegoCore.embed(working, pixels, cipherBytes);
    if (!result.ok) {
      setStatus(el.encryptStatus, 'Gagal menyisipkan data ke gambar.', 'error');
      return;
    }

    const outputCanvas = document.createElement('canvas');
    outputCanvas.width = width;
    outputCanvas.height = height;
    outputCanvas.getContext('2d').putImageData(working, 0, 0);

    let password;
    try {
      password = StegoCore.encodePassword(pixels, width, height);
    } catch (error) {
      setStatus(el.encryptStatus, error.message, 'error');
      return;
    }

    outputCanvas.toBlob((blob) => {
      if (!blob) {
        setStatus(el.encryptStatus, 'Gagal membuat stega image.', 'error');
        return;
      }
      showEncryptResult(password, cipherBytes, shift, blob);
      setStatus(
        el.encryptStatus,
        `Berhasil. ${result.usedPixels.length} pixel dipakai dari ${pixels.length} pixel terpilih.`,
        'success'
      );
    }, 'image/png');
  }

  /* ---------------- decrypt ---------------- */

  async function handleDecryptImage(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    setStatus(el.decryptStatus, 'Memuat gambar...', 'info');
    el.decryptOutput.hidden = true;

    try {
      const image = await loadImage(file);
      state.decryptImageData = imageDataFrom(image);
      el.decryptImageInfo.textContent =
        `Gambar dimuat (${image.naturalWidth}×${image.naturalHeight} px).`;
      setStatus(el.decryptStatus, 'Stega image siap.', 'success');
    } catch (error) {
      setStatus(el.decryptStatus, error.message, 'error');
    }
  }

  function handleDecrypt() {
    setStatus(el.decryptStatus, '', null);

    if (!state.decryptImageData) {
      setStatus(el.decryptStatus, 'Muat stega image terlebih dahulu.', 'error');
      return;
    }

    const width = state.decryptImageData.width;
    const height = state.decryptImageData.height;

    let pixels;
    try {
      pixels = StegoCore.decodePassword(el.decryptPassword.value, width, height);
    } catch (error) {
      setStatus(el.decryptStatus, error.message, 'error');
      return;
    }

    const shift = pixels.length % 256;
    let cipherBytes;
    let plainText;

    try {
      cipherBytes = StegoCore.extract(state.decryptImageData, pixels);
      plainText = StegoCrypto.bytesToText(StegoCrypto.decrypt(cipherBytes, shift));
    } catch (error) {
      setStatus(el.decryptStatus, error.message, 'error');
      return;
    }

    el.decChiperTextOut.textContent = StegoCrypto.toHex(cipherBytes);
    el.plainTextOut.textContent = plainText;
    el.decryptOutput.hidden = false;
    setStatus(el.decryptStatus, 'Dekripsi berhasil.', 'success');
  }

  /* ---------------- init ---------------- */

  function init() {
    initTabs();

    state.drawing = new CanvasDrawing(el.drawCanvas, updateEncryptInfo);

    el.encryptImage.addEventListener('change', handleEncryptImage);
    el.encryptText.addEventListener('input', updateEncryptInfo);
    el.clearDraw.addEventListener('click', () => {
      if (!state.drawing) return;
      state.drawing.clear();
      el.encryptOutput.hidden = true;
      setStatus(el.encryptStatus, 'Pola dihapus.', 'info');
    });
    el.confirmBtn.addEventListener('click', handleConfirm);
    if (el.copyPasswordBtn) el.copyPasswordBtn.addEventListener('click', copyPassword);

    el.decryptImage.addEventListener('change', handleDecryptImage);
    el.decryptBtn.addEventListener('click', handleDecrypt);

    updateEncryptInfo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
