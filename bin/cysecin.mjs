#!/usr/bin/env node
/**
 * cysecin — Open-Source CLI for CysecIn Library (Post-MCP Agent & Developer Tool)
 *
 * Usage:
 *   cysecin topics [--area <area>] [--json]
 *   cysecin search <query> [--list <list>] [--limit <n>] [--json]
 *   cysecin rules --who <health,cards,dod,...> [--q <text>] [--json]
 *   cysecin compare --topic <id> [--size H|S|M|L] [--gov <gov>] [--needs k1,k2] [--price] [--listed] [--json]
 *   cysecin rfp --topic <id> --products <id1,id2> [--json]
 *   cysecin cost --mode business|home [--revenue <band>] [--industry <sector>] [--rdp yes|no] [--json]
 *
 * Environment:
 *   CYSECIN_API_BASE  Override API base URL (default: https://api.cysecin.com)
 *   CYSECIN_API_KEY   Optional free API key for high-volume Laya inference
 */

import { CysecInLibraryClient } from '../src/cysecin-library.mjs';

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[k] = true;
      } else {
        args[k] = next;
        i++;
      }
    } else {
      args._.push(a);
    }
  }
  return args;
}

function usage() {
  console.log(`cysecin — CysecIn Library CLI (verified cybersecurity specs, rules & Open FAIR risk cost)

Commands:
  topics   [--area <id>] [--json]
  search   <query> [--list <list>] [--limit <n>] [--json]
  rules    --who <tags> [--q <text>] [--type fw|reg|cert|bench|model] [--json]
  compare  --topic <id> [--size H|S|M|L] [--gov federal|defense-contractor|state-local-education]
           [--needs k1,k2] [--fee free|paid] [--price] [--listed] [--limit <n>] [--json]
  rfp      --topic <id> --products <id1,id2[,id3,id4]> [--diff] [--json]
  cost     --mode business|home [--revenue <band>] [--industry <sector>] [--rdp yes|no] [--json]

Global flags:
  --api <url>   API base URL (or env CYSECIN_API_BASE)
  --json        Machine-readable JSON output for scripts and AI agents`);
}

function usd(n) {
  return '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  if (!cmd || args.help || cmd === 'help') {
    usage();
    return;
  }

  const baseUrl = args.api || process.env.CYSECIN_API_BASE || 'https://api.cysecin.com';
  const apiKey = process.env.CYSECIN_API_KEY || '';
  const client = new CysecInLibraryClient({ baseUrl, apiKey });

  let out;
  if (cmd === 'topics') {
    out = await client.topics({ area: args.area });
    if (args.json) return console.log(JSON.stringify(out, null, 2));
    console.log(`CysecIn Library Topics (${out.totalTopics}):`);
    out.topics.forEach((t) => console.log(`  ${t.id.padEnd(22)} ${t.name} [${t.audiences.join(',')}]`));
  } else if (cmd === 'search') {
    const q = args._.slice(1).join(' ') || args.q || '';
    if (!q) throw new Error('Provide a search query: cysecin search <query>');
    out = await client.search(q, { list: args.list, limit: Number(args.limit) || 12 });
    if (args.json) return console.log(JSON.stringify(out, null, 2));
    console.log(`Search "${out.query}" — ${out.totalMatched} match(es) (${out.sourceUrl}):`);
    out.results.forEach((r, i) => {
      console.log(`  ${i + 1}. [${r.list}] ${r.name}${r.by ? ' — ' + r.by : ''}`);
      if (r.url) console.log(`     ${r.url}`);
    });
  } else if (cmd === 'rules') {
    out = await client.rules({ who: args.who || '', type: args.type, q: args.q, limit: Number(args.limit) || 20 });
    if (args.json) return console.log(JSON.stringify(out, null, 2));
    console.log(`Applicable rules & frameworks (${out.totalMatched}) — ${out.sourceUrl}:`);
    out.rules.forEach((r, i) => {
      console.log(`  ${i + 1}. ${r.name} [${r.obligation}] (${r.publisher})`);
      if (r.url) console.log(`     ${r.url}`);
    });
  } else if (cmd === 'compare') {
    if (!args.topic) throw new Error('Missing --topic <id>');
    const needs = args.needs ? String(args.needs).split(',').map((s) => s.trim()).filter(Boolean) : [];
    out = await client.rank(args.topic, {
      size: args.size || 'S',
      gov: args.gov || '',
      ind: args.ind || '',
      fee: args.fee || '',
      price: Boolean(args.price),
      listed: Boolean(args.listed),
      needs,
      limit: Number(args.limit) || 10,
    });
    if (args.json) return console.log(JSON.stringify(out, null, 2));
    console.log(`${out.topic.name} (size=${out.appliedFilters.size}) — ${out.topic.url}`);
    out.results.forEach((p) => {
      const badges = p.badges.length ? ` [${p.badges.join(', ')}]` : '';
      console.log(`  #${p.rank} ${p.name} (${p.maker})${badges}`);
      if (p.publicPrice) console.log(`     Price: ${p.publicPrice.text}`);
      if (p.askMaker && p.askMaker[0]) console.log(`     Ask maker: ${p.askMaker[0].question}`);
    });
  } else if (cmd === 'rfp') {
    if (!args.topic || !args.products) throw new Error('Usage: cysecin rfp --topic <id> --products id1,id2');
    const products = String(args.products).split(',').map((s) => s.trim()).filter(Boolean);
    out = await client.compare(args.topic, products, { diffOnly: Boolean(args.diff) });
    if (args.json) return console.log(JSON.stringify(out, null, 2));
    console.log(`RFP Verification Pack — ${out.topic.name}:`);
    console.log('Products:', out.products.map((p) => p.name).join(' vs '));
    out.rfpQuestions.forEach((q, i) => {
      console.log(`  ${i + 1}. [${q.criterion}] ${q.question}`);
      console.log(`     Ask: ${q.askProducts.join(', ')}`);
    });
  } else if (cmd === 'cost') {
    const mode = args.mode === 'home' ? 'home' : 'business';
    const answers =
      mode === 'home'
        ? {
            adults: Number(args.adults) || 2,
            income: args.income || 'r100kTo200k',
            age60Plus: args.senior === 'yes' || args.senior === true,
            investmentsOnline: args.investments === 'yes' || args.investments === true,
            mfa: args.mfa === 'yes' || args.mfa === true ? 'yes' : 'no',
          }
        : {
            industry: args.industry || 'healthcare',
            revenue: args.revenue || 'under25M',
            employees: args.employees || '11to50',
            records: args.records || 'r1kTo10k',
            sensitiveData: args.sensitive ? String(args.sensitive).split(',') : ['health'],
            rdp: args.rdp || 'no',
            controls: args.controls ? String(args.controls).split(',') : ['mfa'],
            downtime: args.downtime || 'few_hours',
          };
    out = await client.estimateCost({ mode, answers });
    if (args.json) return console.log(JSON.stringify(out, null, 2));
    const s = out.summary;
    console.log(`Open FAIR Cyber Risk Cost Estimate (${mode}) — ${out.sourceUrl}`);
    console.log(`  Expected yearly cost (ALE): ${usd(s.expectedAnnualLoss)}`);
    console.log(`  Bad year (1 in 10):         ${usd(s.badYear)}`);
    console.log(`  Severe year (1 in 100):     ${usd(s.severeYear)}`);
    console.log(`  Annual incident chance:     ${(s.chanceOfIncident * 100).toFixed(1)}%`);
  } else {
    throw new Error(`Unknown command: ${cmd}`);
  }
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
