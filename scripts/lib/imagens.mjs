// Leitura de dimensões reais de WebP, PNG e JPEG, sem dependências.
import fs from 'node:fs';

// Devolve [largura, altura] ou null quando o formato não é reconhecido.
export function dimensions(file) {
  const bytes = fs.readFileSync(file);
  const svgTag = bytes.toString('utf8', 0, Math.min(bytes.length, 4096)).match(/<svg\\b[^>]*>/i)?.[0];
  if (svgTag) {
    const attr = name => svgTag.match(new RegExp('\\\\b' + name + '\\\\s*=\\\\s*["\\']([^"\\']+)["\\']', 'i'))?.[1];
    const numeric = value => {
      const match = /^\\s*(\\d+(?:\\.\\d+)?)(?:px)?\\s*$/.exec(value || '');
      return match ? Number(match[1]) : null;
    };
    let width = numeric(attr('width')), height = numeric(attr('height'));
    const viewBox = attr('viewBox');
    if ((!width || !height) && viewBox) {
      const values = viewBox.trim().split(/[\\s,]+/).map(Number);
      if (values.length === 4) { width ||= values[2]; height ||= values[3]; }
    }
    if (width > 0 && height > 0) return [Math.round(width), Math.round(height)];
  }
  if (bytes.length >= 24 && bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) &&
      bytes.toString('ascii', 12, 16) === 'IHDR') return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  if (bytes.length >= 20 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
    for (let offset = 12; offset + 8 <= bytes.length;) {
      const type = bytes.toString('ascii', offset, offset + 4);
      const length = bytes.readUInt32LE(offset + 4);
      const start = offset + 8;
      if (start + length > bytes.length) break;
      if (type === 'VP8X' && length >= 10) return [1 + bytes.readUIntLE(start + 4, 3), 1 + bytes.readUIntLE(start + 7, 3)];
      if (type === 'VP8L' && length >= 5 && bytes[start] === 0x2f) {
        const bits = bytes.readUInt32LE(start + 1);
        return [1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff)];
      }
      if (type === 'VP8 ' && length >= 10 && bytes.readUIntLE(start + 3, 3) === 0x2a019d) {
        return [bytes.readUInt16LE(start + 6) & 0x3fff, bytes.readUInt16LE(start + 8) & 0x3fff];
      }
      offset = start + length + (length % 2);
    }
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    for (let offset = 2; offset < bytes.length && bytes[offset++] === 0xff;) {
      while (bytes[offset] === 0xff) offset++;
      const marker = bytes[offset++];
      if (marker === 0xda || marker === 0xd9 || offset + 2 > bytes.length) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      const length = bytes.readUInt16BE(offset);
      if (length < 2 || offset + length > bytes.length) break;
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker) && length >= 7) {
        return [bytes.readUInt16BE(offset + 5), bytes.readUInt16BE(offset + 3)];
      }
      offset += length;
    }
  }
  return null;
}

// Versão estrita usada pelo gerador: imagem ilegível interrompe o build com mensagem clara.
export function imageSize(file) {
  const size = dimensions(file);
  if (!size || !size[0] || !size[1]) throw new Error('imagem inválida ou formato não suportado (use WebP, PNG, JPEG ou SVG): ' + file);
  return { width: size[0], height: size[1], bytes: fs.statSync(file).size };
}
