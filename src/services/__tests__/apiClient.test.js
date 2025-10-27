import { apiFetch } from '../apiClient';

describe('apiClient apiFetch', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('parses JSON success', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: () => Promise.resolve(JSON.stringify({ data: { ok: true } }))
    });
    const res = await apiFetch('/test');
    expect(res.data.ok).toBe(true);
  });

  it('throws on non-ok', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: () => Promise.resolve(JSON.stringify({ error: 'Boom' }))
    });
    await expect(apiFetch('/fail')).rejects.toThrow('Boom');
  });
});
