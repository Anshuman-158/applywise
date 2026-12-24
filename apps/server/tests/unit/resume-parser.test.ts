import { describe, expect, it } from 'vitest';
import { cleanAndNormalizeText } from '../../src/modules/resume/resume.parser.js';

describe('Resume Text Cleaner', () => {
  it('strips null bytes, normalizes CRLF and unicode bullets, and collapses excess blank lines', () => {
    const messy = 'John\u0000 Doe\r\n\r\n\r\n\u2022 Built   Node.js   APIs\r\n\u25E6 Docker  ';
    const cleaned = cleanAndNormalizeText(messy);

    expect(cleaned).toBe('John Doe\n\n- Built Node.js APIs\n- Docker');
  });
});
