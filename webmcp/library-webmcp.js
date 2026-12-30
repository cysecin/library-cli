/**
 * CysecIn Library — WebMCP Browser-Native Agent Toolkit
 *
 * Progressive enhancement for W3C WebML / Chrome 146–149+ WebMCP
 * (`document.modelContext.registerTool` with `navigator.modelContext` fallback).
 *
 * Turns cysecin.com/library and cysecin.com/library/compare into a native,
 * typed, zero-scraping toolkit for in-browser AI agents. Silently no-ops on
 * browsers that do not yet implement WebMCP.
 */
(function () {
  'use strict';

  var mc =
    (typeof document !== 'undefined' && document.modelContext) ||
    (typeof navigator !== 'undefined' && navigator.modelContext) ||
    null;

  if (!mc || typeof mc.registerTool !== 'function') return;

  var API_BASE = (typeof window !== 'undefined' && window.CYSECIN_API_BASE) || '';

  async function callJson(path, opts) {
    var res = await fetch(API_BASE + path, opts);
    var data = await res.json();
    return { content: [{ type: 'text', text: JSON.stringify(data) }] };
  }

  var TOOLS = [
    {
      name: 'cysecin_search_library',
      description: 'Search 24,759 verified cybersecurity resources (frameworks, CIS/STIG guides, free government help, products, schools, careers) in CysecIn Library.',
      inputSchema: {
        type: 'object',
        properties: {
          q: { type: 'string', description: 'Search phrase (at least 2 characters)' },
          list: { type: 'string', description: 'Optional list filter: frameworks, benchmarks, government, careers, training, degrees, products, providers' },
          limit: { type: 'integer', minimum: 1, maximum: 50 },
        },
        required: ['q'],
      },
      execute: function (args) {
        var p = new URLSearchParams({ q: String(args.q || ''), limit: String(args.limit || 15) });
        if (args.list) p.set('list', String(args.list));
        return callJson('/api/v1/search?' + p.toString());
      },
    },
    {
      name: 'cysecin_find_regulations',
      description: 'Find U.S. and international cybersecurity laws, regulations, and frameworks that apply to a business, government agency, or family profile.',
      inputSchema: {
        type: 'object',
        properties: {
          who: { type: 'array', items: { type: 'string' }, description: 'Tags such as small, health, cards, dod, fedcon, bank, school, plant, home' },
          q: { type: 'string', description: 'Optional keyword filter' },
        },
      },
      execute: function (args) {
        var p = new URLSearchParams();
        if (Array.isArray(args.who) && args.who.length) p.set('who', args.who.join(','));
        if (args.q) p.set('q', String(args.q));
        return callJson('/api/v1/rules?' + p.toString());
      },
    },
    {
      name: 'cysecin_compare_category',
      description: 'Rank or compare cybersecurity products in one of 82 CysecIn Library categories from verifiable maker spec sheets and public U.S. registers.',
      inputSchema: {
        type: 'object',
        properties: {
          topic: { type: 'string', description: 'Topic slug (e.g. endpoint, firewalls, mdr, siem, email-security)' },
          size: { type: 'string', enum: ['H', 'S', 'M', 'L'] },
          gov: { type: 'string', enum: ['', 'federal', 'state-local-education', 'defense-contractor'] },
          needs: { type: 'array', items: { type: 'string' } },
          price: { type: 'boolean', description: 'Only products with a public price' },
          listed: { type: 'boolean', description: 'Only products on a government register' },
          products: { type: 'array', items: { type: 'string' }, description: '2 to 4 product IDs for side-by-side comparison mode' },
        },
        required: ['topic'],
      },
      execute: function (args) {
        var body = Object.assign({ mode: Array.isArray(args.products) && args.products.length >= 2 ? 'compare' : 'rank' }, args);
        return callJson('/api/library/rank', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
      },
    },
    {
      name: 'cysecin_estimate_cyber_cost',
      description: 'Run CysecIn Library deterministic Open FAIR + NIST IR 8286A Monte Carlo estimate of yearly cyber incident costs for a U.S. business or household.',
      inputSchema: {
        type: 'object',
        properties: {
          mode: { type: 'string', enum: ['business', 'home'] },
          answers: { type: 'object', description: 'Business or household risk profile fields' },
        },
        required: ['mode'],
      },
      execute: function (args) {
        return callJson('/api/v1/cost', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: args.mode, answers: args.answers || {} }),
        });
      },
    },
    {
      name: 'cysecin_match_needs',
      description: 'Map a plain-English security need statement to matching CysecIn Library checkboxes via Laya (nothing stored).',
      inputSchema: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
          text: { type: 'string', maxLength: 400 },
        },
        required: ['topic', 'text'],
      },
      execute: function (args) {
        return callJson('/api/laya', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ c: args.topic, q: args.text }),
        });
      },
    },
  ];

  TOOLS.forEach(function (tool) {
    try {
      mc.registerTool(tool);
    } catch (e) {
      // Ignore individual registration errors on partial browser drafts
    }
  });
})();
