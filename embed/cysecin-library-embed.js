/**
 * CysecIn Library — Public Read-Only Partner Embed Widget
 *
 * For MSPs, cyber insurance brokers, chambers of commerce, schools, and local
 * business associations to embed a CysecIn Library launcher or live category
 * shortlist with zero tracking and canonical CysecIn attribution.
 *
 * Usage:
 *   <div data-cysecin-embed="compare" data-topic="endpoint" data-size="S"></div>
 *   <script src="https://www.cysecin.com/embed/cysecin-library-embed.js" defer></script>
 */
(function () {
  'use strict';

  var DEFAULT_API = 'https://api.cysecin.com';
  var SITE = 'https://www.cysecin.com';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function injectStyleOnce() {
    if (document.getElementById('cysecin-embed-style')) return;
    var st = document.createElement('style');
    st.id = 'cysecin-embed-style';
    st.textContent =
      '.cy-emb,.cy-emb *{box-sizing:border-box;border-radius:0!important;font-family:Montserrat,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif}' +
      '.cy-emb{background:#fff;color:#111827;border:1px solid #d1d5db;border-top:4px solid #ff7900;padding:16px;max-width:640px}' +
      '.cy-emb-h{font-size:17px;font-weight:700;margin:0 0 6px}' +
      '.cy-emb-p{font-size:14px;color:#4b5563;margin:0 0 12px}' +
      '.cy-emb-list{list-style:none;padding:0;margin:0 0 14px;border-top:1px solid #e5e7eb}' +
      '.cy-emb-list li{padding:8px 0;border-bottom:1px solid #e5e7eb;font-size:14px}' +
      '.cy-emb-cta{display:inline-block;background:#ec6c00;color:#fff!important;text-decoration:none;font-size:16px;font-weight:700;padding:10px 16px}' +
      '.cy-emb-foot{margin-top:12px;font-size:12px;color:#4b5563}' +
      '.cy-emb-foot a{color:#111827;font-weight:600}';
    document.head.appendChild(st);
  }

  async function mountCompare(el) {
    var api = el.getAttribute('data-api') || DEFAULT_API;
    var topic = el.getAttribute('data-topic') || 'endpoint';
    var size = el.getAttribute('data-size') || 'S';
    var gov = el.getAttribute('data-gov') || '';

    el.innerHTML = '<div class="cy-emb"><p class="cy-emb-p">Loading CysecIn Library comparison…</p></div>';
    try {
      var res = await fetch(api.replace(/\/+$/, '') + '/api/library/rank', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic, size: size, gov: gov, limit: 5 }),
      });
      var d = await res.json();
      if (!res.ok || d.error) throw new Error(d.error || 'Unavailable');
      var items = (d.results || [])
        .map(function (p) {
          return (
            '<li><strong>#' + p.rank + ' ' + esc(p.name) + '</strong> (' + esc(p.maker) + ')' +
            (p.publicPrice ? ' — ' + esc(p.publicPrice.text) : '') +
            '</li>'
          );
        })
        .join('');
      el.innerHTML =
        '<div class="cy-emb">' +
        '<h3 class="cy-emb-h">' + esc(d.topic.name) + ' — Verified Spec-Sheet Top 5</h3>' +
        '<p class="cy-emb-p">' + esc(d.topic.summary) + '</p>' +
        '<ol class="cy-emb-list">' + items + '</ol>' +
        '<a class="cy-emb-cta" href="' + esc(d.topic.url) + '" target="_blank" rel="noopener">Open full comparison in CysecIn Library</a>' +
        '<p class="cy-emb-foot">Powered by <a href="' + SITE + '/library" target="_blank" rel="noopener">CysecIn Library</a> · Zero vendor pay-to-play · <a href="' + SITE + '/book" target="_blank" rel="noopener">Free 15-Min Assessment</a></p>' +
        '</div>';
    } catch (e) {
      el.innerHTML =
        '<div class="cy-emb">' +
        '<h3 class="cy-emb-h">CysecIn Library</h3>' +
        '<p class="cy-emb-p">Compare 3,370 cybersecurity products across 82 topics from verifiable maker spec sheets.</p>' +
        '<a class="cy-emb-cta" href="' + SITE + '/library/compare?c=' + encodeURIComponent(topic) + '" target="_blank" rel="noopener">Open CysecIn Library</a>' +
        '</div>';
    }
  }

  function mountCost(el) {
    el.innerHTML =
      '<div class="cy-emb">' +
      '<h3 class="cy-emb-h">What could a cyber incident cost?</h3>' +
      '<p class="cy-emb-p">Standards-based Open FAIR + NIST IR 8286A estimate from published U.S. claims data. Runs in your browser; nothing is stored.</p>' +
      '<a class="cy-emb-cta" href="' + SITE + '/check-cost" target="_blank" rel="noopener">Estimate your cyber risk cost</a>' +
      '<p class="cy-emb-foot">Powered by <a href="' + SITE + '/library" target="_blank" rel="noopener">CysecIn Library</a> · <a href="' + SITE + '/book" target="_blank" rel="noopener">Free 15-Min Assessment</a></p>' +
      '</div>';
  }

  function init() {
    injectStyleOnce();
    var nodes = document.querySelectorAll('[data-cysecin-embed]');
    for (var i = 0; i < nodes.length; i++) {
      var mode = nodes[i].getAttribute('data-cysecin-embed');
      if (mode === 'cost') mountCost(nodes[i]);
      else mountCompare(nodes[i]);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
