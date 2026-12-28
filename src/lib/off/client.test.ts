import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { getCategoryParents, getProduct, searchProducts } from './client';
import { OFF_PRODUCT_FIELDS } from './config';

const fetchMock = jest.fn<typeof fetch>();
const realFetch = globalThis.fetch;

/** Only the parts of a `Response` the client reads. */
function answer(status: number, body: unknown) {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return { status, ok: status >= 200 && status < 300, text: async () => text } as Response;
}

/** A server that never answers; rejects like `fetch` when the request is aborted. */
function neverAnswer() {
  fetchMock.mockImplementation(
    (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
      })
  );
}

function lastCall() {
  const [url, init] = fetchMock.mock.lastCall!;
  return { url: new URL(String(url)), headers: init?.headers as Record<string, string> };
}

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

describe('requests', () => {
  it('identifies the app with a real contact on every endpoint', async () => {
    fetchMock.mockImplementation(async () =>
      answer(200, { status: 1, product: { code: '1' }, products: [] })
    );
    await getProduct('3017620422003');
    await searchProducts({ categoryTag: 'en:butters' });
    await getCategoryParents('en:butters');

    expect(fetchMock).toHaveBeenCalledTimes(3);
    for (const [, init] of fetchMock.mock.calls) {
      const userAgent = (init?.headers as Record<string, string>)['User-Agent'];
      expect(userAgent).toMatch(/^MilkApp\/1\.0 \([^\s@]+@[^\s@]+\)$/);
      expect(userAgent).not.toContain('exemple');
    }
  });

  it('reads a product by barcode with the useful fields only', async () => {
    fetchMock.mockResolvedValue(answer(200, { status: 1, product: { code: '3017620422003' } }));

    await expect(getProduct('3017620422003')).resolves.toEqual({ code: '3017620422003' });
    const { url } = lastCall();
    expect(url.pathname).toBe('/api/v2/product/3017620422003');
    expect(url.searchParams.get('fields')).toBe(OFF_PRODUCT_FIELDS.join(','));
  });

  it('searches with the filters given, and leaves out the others', async () => {
    fetchMock.mockResolvedValue(answer(200, { products: [] }));

    await searchProducts({ categoryTag: 'en:butters', countryTag: 'en:france', pageSize: 50 });
    const { url } = lastCall();
    expect(url.pathname).toBe('/api/v2/search');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      fields: OFF_PRODUCT_FIELDS.join(','),
      categories_tags: 'en:butters',
      countries_tags: 'en:france',
      page_size: '50',
    });
  });
});

describe('typed errors', () => {
  it.each([
    ['HTTP 404', answer(404, { status: 0 })],
    ['HTTP 200 with status 0', answer(200, { status: 0 })],
  ])('not-found: %s', async (_name, response) => {
    fetchMock.mockResolvedValue(response);
    await expect(getProduct('0000000000000')).rejects.toMatchObject({
      kind: 'not-found',
      barcode: '0000000000000',
    });
  });

  it('network: no answer from the server', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(getProduct('3017620422003')).rejects.toMatchObject({ kind: 'network' });
  });

  it('timeout: the server is too slow', async () => {
    neverAnswer();
    await expect(getProduct('3017620422003', { timeoutMs: 10 })).rejects.toMatchObject({
      kind: 'timeout',
      timeoutMs: 10,
    });
  });

  it('http: the HTML page served with a 503', async () => {
    fetchMock.mockResolvedValue(answer(503, '<html>Service unavailable</html>'));
    await expect(searchProducts({ categoryTag: 'en:butters' })).rejects.toMatchObject({
      kind: 'http',
      status: 503,
    });
  });

  it('http: an answer without a product is never taken for one', async () => {
    fetchMock.mockResolvedValue(answer(200, '<html></html>'));
    await expect(getProduct('3017620422003')).rejects.toMatchObject({ kind: 'http' });
  });

  it('rethrows a cancellation asked by the caller untouched', async () => {
    neverAnswer();
    const controller = new AbortController();
    const request = getProduct('3017620422003', { signal: controller.signal });
    controller.abort();
    await expect(request).rejects.toThrow('Aborted');
    await expect(request).rejects.not.toHaveProperty('kind');
  });
});
