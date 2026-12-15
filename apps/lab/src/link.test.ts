import { packLink } from '@weasel-js/labkit/link';
import { describe, expect, it } from 'vitest';
import { LINK, stateInText } from './link';
import { DEFAULT_STATE } from './state';

const token = (v: unknown) => Buffer.from(JSON.stringify(v)).toString('base64url');
const basket = { ...DEFAULT_STATE, preset: 'basket' as const };

describe('stateInText', () => {
  it('finds the lab link inside an exported SVG', () => {
    const svg = `<svg><g fill="#fff"/><metadata>https://example.com/rosee/#${packLink(basket, LINK)}</metadata></svg>`;
    expect(stateInText(svg)?.preset).toBe('basket');
  });

  it('still reads the #s= link an SVG exported before versioned links carries', () => {
    const svg = `<svg><metadata>https://example.com/rosee/#s=${token(basket)}</metadata><g/></svg>`;
    expect(stateInText(svg)?.preset).toBe('basket');
  });

  it('returns null for a file with no link, an unreadable one, or one from a newer lab', () => {
    expect(stateInText('<svg><g fill="#0b0d12"/></svg>')).toBeNull();
    expect(stateInText('<metadata>#s=!!!</metadata>')).toBeNull();
    expect(stateInText('<metadata>#s=bm90IGpzb24</metadata>')).toBeNull();
    expect(stateInText(`<metadata>#${LINK.version + 1}.${token(basket)}</metadata>`)).toBeNull();
  });
});
