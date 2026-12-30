/**
 * stego.js
 * --------
 * Inti steganografi LSB (Least Significant Bit) dan pengelolaan password pola pixel.
 *
 * - 3 bit per pixel disisipkan: bit ke-0 dari kanal R, G, B (alpha tidak disentuh).
 * - Header 4 byte menyimpan panjang payload.
 * - Password = daftar index pixel terpilih, dikodekan base64url dengan prefix STG1-.
 *
 * Diekspos sebagai window.StegoCore.
 */
(function (global) {
  'use strict';

  const BITS_PER_PIXEL = 3;
  const HEADER_BYTES = 4;
  const PASSWORD_PREFIX = 'STG1-';

  function bitAt(byte, index) {
    return (byte >> (7 - index)) & 1;
  }

  function writeBits(imageData, pixels, bytes, bitCount) {
    const data = imageData.data;
    let bitIndex = 0;

    for (let i = 0; i < pixels.length; i += 1) {
      const base = pixels[i] * 4;
      for (let channel = 0; channel < BITS_PER_PIXEL; channel += 1) {
        if (bitIndex >= bitCount) return;
        const bit = bitAt(bytes[bitIndex >> 3], bitIndex & 7);
        data[base + channel] = (data[base + channel] & 0xfe) | bit;
        bitIndex += 1;
      }
    }
  }

  function readBits(imageData, pixels, bitCount) {
    const data = imageData.data;
    const out = new Uint8Array(Math.ceil(bitCount / 8));
    let bitIndex = 0;

    for (let i = 0; i < pixels.length; i += 1) {
      const base = pixels[i] * 4;
      for (let channel = 0; channel < BITS_PER_PIXEL; channel += 1) {
        if (bitIndex >= bitCount) return out;
        if (data[base + channel] & 1) {
          out[bitIndex >> 3] |= 1 << (7 - (bitIndex & 7));
        }
        bitIndex += 1;
      }
    }
    return out;
  }

  /** Kapasitas maksimum payload (byte) untuk N pixel. */
  function capacityFor(pixelCount) {
    if (!Number.isFinite(pixelCount) || pixelCount < 0) return 0;
    return Math.max(0, Math.floor((pixelCount * BITS_PER_PIXEL) / 8) - HEADER_BYTES);
  }

  /** Jumlah pixel minimal yang dibutuhkan untuk menyimpan N byte payload. */
  function pixelsForBytes(byteCount) {
    return Math.ceil(((HEADER_BYTES + byteCount) * 8) / BITS_PER_PIXEL);
  }

  /**
   * Menyisipkan payload ke imageData pada pixel terpilih.
   * Jika pixel lebih banyak dari kebutuhan, hanya pixel awal yang dipakai.
   */
  function embed(imageData, pixels, payload) {
    const header = new Uint8Array(HEADER_BYTES);
    new DataView(header.buffer).setUint32(0, payload.length, false);

    const fullPayload = new Uint8Array(HEADER_BYTES + payload.length);
    fullPayload.set(header, 0);
    fullPayload.set(payload, HEADER_BYTES);

    const needed = pixelsForBytes(payload.length);
    if (pixels.length < needed) {
      return { ok: false, neededPixels: needed };
    }

    const usedPixels = pixels.slice(0, needed);
    writeBits(imageData, usedPixels, fullPayload, fullPayload.length * 8);
    return { ok: true, neededPixels: needed, usedPixels: usedPixels };
  }

  /** Mengambil payload dari imageData berdasarkan daftar pixel pada password. */
  function extract(imageData, pixels) {
    if (!pixels || pixels.length === 0) {
      throw new Error('Password tidak memuat pixel.');
    }

    const headerBytes = readBits(imageData, pixels, HEADER_BYTES * 8);
    const length = new DataView(headerBytes.buffer).getUint32(0, false);
    const maxLength = capacityFor(pixels.length);

    if (!Number.isFinite(length) || length < 0 || length > maxLength) {
      throw new Error('Password tidak cocok dengan gambar ini.');
    }

    const raw = readBits(imageData, pixels, (HEADER_BYTES + length) * 8);
    return raw.slice(HEADER_BYTES);
  }

  function toBase64Url(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function fromBase64Url(value) {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  /** Buat password dari daftar index pixel (sudah terurut). */
  function encodePassword(pixels, width, height) {
    if (!pixels || pixels.length === 0) {
      throw new Error('Tidak ada pixel terpilih untuk dibuat password.');
    }

    const totalPixels = width * height;
    const buffer = new ArrayBuffer(4 + pixels.length * 4);
    const view = new DataView(buffer);
    view.setUint32(0, pixels.length, false);

    pixels.forEach((pixelIndex, i) => {
      if (!Number.isInteger(pixelIndex) || pixelIndex < 0 || pixelIndex >= totalPixels) {
        throw new Error('Index pixel di luar ukuran gambar.');
      }
      view.setUint32(4 + i * 4, pixelIndex, false);
    });

    return PASSWORD_PREFIX + toBase64Url(new Uint8Array(buffer));
  }

  /** Parse password menjadi daftar index pixel. */
  function decodePassword(password, width, height) {
    const raw = String(password || '').trim();
    if (!raw.startsWith(PASSWORD_PREFIX)) {
      throw new Error('Format password tidak dikenal (harus diawali STG1-).');
    }

    let bytes;
    try {
      bytes = fromBase64Url(raw.slice(PASSWORD_PREFIX.length));
    } catch (error) {
      throw new Error('Password tidak valid atau rusak.');
    }

    if (bytes.length < 4) {
      throw new Error('Password terlalu pendek.');
    }

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const count = view.getUint32(0, false);
    if (count < 1 || 4 + count * 4 !== bytes.length) {
      throw new Error('Isi password tidak konsisten.');
    }

    const totalPixels = width * height;
    const pixels = [];
    for (let i = 0; i < count; i += 1) {
      const pixelIndex = view.getUint32(4 + i * 4, false);
      if (pixelIndex >= totalPixels) {
        throw new Error('Password memuat pixel di luar gambar.');
      }
      pixels.push(pixelIndex);
    }
    return pixels;
  }

  global.StegoCore = {
    BITS_PER_PIXEL,
    PASSWORD_PREFIX,
    capacityFor,
    pixelsForBytes,
    embed,
    extract,
    encodePassword,
    decodePassword
  };
})(window);
