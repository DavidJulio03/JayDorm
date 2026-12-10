import { describe, expect, it } from 'vitest';
import { parseEnv } from '@/lib/env';

describe('environment configuration parser', () => {
  it('defaults to mock mode and localhost backend URL when variables are omitted', () => {
    expect(parseEnv({})).toEqual({
      NEXT_PUBLIC_API_MODE: 'mock',
      NEXT_PUBLIC_API_BASE_URL: 'http://localhost:4000',
    });
  });

  it('accepts api mode with a valid backend URL', () => {
    expect(
      parseEnv({
        NEXT_PUBLIC_API_MODE: 'api',
        NEXT_PUBLIC_API_BASE_URL: 'https://api.jaydorm.etown.edu',
      }),
    ).toEqual({
      NEXT_PUBLIC_API_MODE: 'api',
      NEXT_PUBLIC_API_BASE_URL: 'https://api.jaydorm.etown.edu',
    });
  });

  it('rejects unsupported API modes or malformed URLs', () => {
    expect(() => parseEnv({ NEXT_PUBLIC_API_MODE: 'invalid' })).toThrow();
    expect(() => parseEnv({ NEXT_PUBLIC_API_BASE_URL: 'not-a-url' })).toThrow();
  });
});
