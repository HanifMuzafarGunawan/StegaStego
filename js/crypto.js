/**
 * crypto.js
 * ---------
 * Caesar cipher yang bekerja pada byte (0-255), bukan hanya A-Z.
 * Shift dihitung dari jumlah pixel terpilih: shift = jumlahPixel % 256.
 *
 * Diekspos sebagai window.StegoCrypto agar bisa dipakai oleh app.js
 * tanpa ES module (index.html bisa dibuka langsung lewat file://).
 */
(function (global) {
  'use strict';

  /** Normalisasi shift ke rentang 0-255. */
  function normalizeShift(shift) {
    const value = Number(shift);
    if (!Number.isFinite(value)) {
      throw new Error('Nilai shift Caesar tidak valid.');
    }
    return ((Math.trunc(value) % 256) + 256) % 256;
  }

  /** Transformasi byte. direction = 1 untuk enkripsi, -1 untuk dekripsi. */
  function transform(bytes, shift, direction) {
    const s = normalizeShift(shift);
    const result = new Uint8Array(bytes.length);

    for (let i = 0; i < bytes.length; i += 1) {
      const byte = bytes[i] & 0xff;
      result[i] = direction === 1
        ? (byte + s) & 0xff
        : (byte - s + 256) & 0xff;
    }
    return result;
  }

  global.StegoCrypto = {
    encrypt(bytes, shift) {
      return transform(bytes, shift, 1);
    },

    decrypt(bytes, shift) {
      return transform(bytes, shift, -1);
    },

    textToBytes(text) {
      return new TextEncoder().encode(text);
    },

    bytesToText(bytes) {
      return new TextDecoder().decode(bytes);
    },

    toHex(bytes) {
      return Array.from(bytes)
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join(' ');
    }
  };
})(window);
