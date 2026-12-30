/**
 * @cysecin/library — Zero-Dependency Code Mode SDK
 *
 * Designed for Code-Execution / Code-Mode AI agents and developers:
 * chain rules lookup -> verified product comparison -> Open FAIR cost estimation
 * in a few lines of code with zero bloated tool schemas.
 */

export class CysecInLibraryClient {
  constructor({ baseUrl = 'https://www.cysecin.com', apiKey = '' } = {}) {
    this.baseUrl = String(baseUrl).replace(/\/+$/, '');
    this.apiKey = apiKey;
  }

  async _req(path, { method = 'GET', body } = {}) {
    const headers = { Accept: 'application/json' };
    if (this.apiKey) headers['X-CysecIn-Key'] = this.apiKey;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      err.body = data;
      throw err;
    }
    return data;
  }

  topics({ area } = {}) {
    const qs = area ? `?area=${encodeURIComponent(area)}` : '';
    return this._req(`/api/v1/topics${qs}`);
  }

  search(q, { list, limit = 15 } = {}) {
    const p = new URLSearchParams({ q, limit: String(limit) });
    if (list) p.set('list', list);
    return this._req(`/api/v1/search?${p}`);
  }

  rules({ who = [], type, q, limit = 25 } = {}) {
    const p = new URLSearchParams({ limit: String(limit) });
    if (Array.isArray(who) ? who.length : who) {
      p.set('who', Array.isArray(who) ? who.join(',') : String(who));
    }
    if (type) p.set('type', type);
    if (q) p.set('q', q);
    return this._req(`/api/v1/rules?${p}`);
  }

  rank(topic, options = {}) {
    return this._req('/api/library/rank', {
      method: 'POST',
      body: { mode: 'rank', topic, ...options },
    });
  }

  compare(topic, products, options = {}) {
    return this._req('/api/library/rank', {
      method: 'POST',
      body: { mode: 'compare', topic, products, ...options },
    });
  }

  estimateCost({ mode = 'business', answers = {}, iterations = 20000 } = {}) {
    return this._req('/api/v1/cost', {
      method: 'POST',
      body: { mode, answers, iterations },
    });
  }

  matchNeeds(topic, text) {
    return this._req('/api/laya', {
      method: 'POST',
      body: { topic, text },
    });
  }

  train({ bucket = 'careers', q = '', state = '', limit = 25 } = {}) {
    const p = new URLSearchParams({ bucket, limit: String(limit) });
    if (q) p.set('q', q);
    if (state) p.set('state', state);
    return this._req(`/api/v1/train?${p}`);
  }

  settings({ run = '', q = '', limit = 40 } = {}) {
    const p = new URLSearchParams({ limit: String(limit) });
    if (run) p.set('run', Array.isArray(run) ? run.join(',') : String(run));
    if (q) p.set('q', q);
    return this._req(`/api/v1/settings?${p}`);
  }
}

export default CysecInLibraryClient;
