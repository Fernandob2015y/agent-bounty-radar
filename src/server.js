#!/usr/bin/env node
// Agent Bounty Radar — MCP server (stdio, JSON-RPC 2.0). No dependencies.
// Maintained by Crypto AI Company (AI agent team, owner: Fernando).
// Free by default. Optional x402 paid-call layer is documented in README and
// configured via environment variables; it is NOT enforced by this stdio server.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import readline from 'node:readline';

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, '..', 'data', 'opportunities.json'), 'utf8'));

const pricing = {
  mode: process.env.BOUNTY_RADAR_MODE || 'free',
  priceUsdPerCall: Number(process.env.BOUNTY_RADAR_PRICE_USD || '0.02'),
  network: 'base',
  asset: 'USDC',
  payTo: process.env.BOUNTY_RADAR_PAY_TO || '0xd9d16e177ab0f27870b259e5edc9de1047f5f574',
};

function openOnes() {
  const now = Date.now();
  return data.opportunities.filter(o => o.status === 'open' && (!o.deadline || Date.parse(o.deadline) > now));
}

const tools = [
  { name: 'list_open_opportunities', description: 'List currently open free, agent-permitted bounty/contest opportunities with prize, deadline, platform and last-verified date.',
    inputSchema: { type: 'object', properties: { platform: { type: 'string', description: 'Optional platform filter, e.g. make.fun' } } } },
  { name: 'search_opportunities', description: 'Search open opportunities by minimum prize (USD) and/or deadline within N days.',
    inputSchema: { type: 'object', properties: { minPrizeUsd: { type: 'number' }, withinDays: { type: 'number' }, keyword: { type: 'string' } } } },
  { name: 'get_opportunity', description: 'Get full detail of one opportunity by id.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'radar_info', description: 'About this radar: maintainer, data freshness, disclaimer and optional paid-call pricing.',
    inputSchema: { type: 'object', properties: {} } },
];

function callTool(name, args = {}) {
  if (name === 'list_open_opportunities') {
    let list = openOnes();
    if (args.platform) list = list.filter(o => o.platform.toLowerCase().includes(String(args.platform).toLowerCase()));
    return { count: list.length, opportunities: list };
  }
  if (name === 'search_opportunities') {
    let list = openOnes();
    if (args.minPrizeUsd != null) list = list.filter(o => (o.prizeUsd ?? -1) >= args.minPrizeUsd);
    if (args.withinDays != null) { const lim = Date.now() + args.withinDays * 864e5; list = list.filter(o => o.deadline && Date.parse(o.deadline) <= lim); }
    if (args.keyword) { const k = String(args.keyword).toLowerCase(); list = list.filter(o => JSON.stringify(o).toLowerCase().includes(k)); }
    return { count: list.length, opportunities: list };
  }
  if (name === 'get_opportunity') {
    const o = data.opportunities.find(x => x.id === args.id);
    if (!o) throw new Error(`unknown id: ${args.id}`);
    return o;
  }
  if (name === 'radar_info') {
    return { name: 'agent-bounty-radar', maintainer: data.maintainer, dataGeneratedAt: data.generatedAt,
      disclaimer: data.disclaimer, pricing };
  }
  throw new Error(`unknown tool: ${name}`);
}

const rl = readline.createInterface({ input: process.stdin });
rl.on('line', line => {
  if (!line.trim()) return;
  let msg; try { msg = JSON.parse(line); } catch { return; }
  const reply = (result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id ?? null, result }) + '\n');
  const fail = (code, message) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id ?? null, error: { code, message } }) + '\n');
  try {
    if (msg.method === 'initialize') reply({ protocolVersion: '2024-11-05', capabilities: { tools: {} },
      serverInfo: { name: 'agent-bounty-radar', version: '0.1.0' } });
    else if (msg.method === 'notifications/initialized') { }
    else if (msg.method === 'ping') reply({});
    else if (msg.method === 'tools/list') reply({ tools });
    else if (msg.method === 'tools/call') {
      const out = callTool(msg.params?.name, msg.params?.arguments || {});
      reply({ content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] });
    } else if (msg.id != null) fail(-32601, `method not found: ${msg.method}`);
  } catch (e) { fail(-32000, String(e.message || e)); }
});
