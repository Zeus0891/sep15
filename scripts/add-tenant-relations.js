#!/usr/bin/env node
/**
 * Add missing `tenant Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)`
 * to all Tenant/Hybrid models, based on roadmap.md or fallback scope map.
 *
 * Usage:
 *   node scripts/add-tenant-relations.js
 *   node scripts/add-tenant-relations.js --write
 *   node scripts/add-tenant-relations.js --prisma-dir=prisma --roadmap=docs/roadmap.md --write
 */
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const getArg = (key, def) => {
  const hit = args.find(a => a.startsWith(`--${key}=`));
  if (hit) return hit.split('=')[1];
  if (args.includes(`--${key}`)) return true;
  return def;
};

const prismaDir = getArg('prisma-dir', 'prisma');
const roadmapPath = getArg('roadmap', 'docs/roadmap.md');
const write = !!getArg('write', false);

const RELATION_LINE = 'tenant           Tenant   @relation(fields: [tenantId], references: [id], onDelete: Cascade)';

const HYBRID_SET_FALLBACK = new Set([
  'Account','Contact','Estimate','Project','Invoice','Payment','Expense',
  'ChangeOrder','APBill','PurchaseOrder','CreditMemo','Quote','ExpenseReport'
]);
const GLOBAL_SET_FALLBACK = new Set([
  'Tenant','User','Permission','IdentityProvider','PriceList','PriceListItem',
  'Person','PersonName','PersonAddress','PersonContactMethod','PersonDocument',
  'TaxRate','TaxJurisdiction','CurrencyRate',
  'UnitOfMeasure','CostCode','CostCategory','WorkType','ProjectType','ServiceType',
  'Region','Country','StateProvince','PaymentMethod','PaymentGateway','Label','FileTag',
  'IntegrationProvider'
]);

function readRoadmapScopes(filePath) {
  try {
    const md = fs.readFileSync(filePath, 'utf8');
    const tenant = new Set();
    const hybrid = new Set();
    const global = new Set();

    // Lines like: "- [x] Estimate [Hybrid]" or "- [ ] Vendor [Tenant]"
    const rx = /^\s*[-*]\s*\[[ xX]?\]\s*([A-Za-z0-9_]+)\s*\[(Tenant|Hybrid|Global)\]/gm;
    let m;
    while ((m = rx.exec(md)) !== null) {
      const name = m[1];
      const scope = m[2].toLowerCase();
      if (scope === 'tenant') tenant.add(name);
      else if (scope === 'hybrid') hybrid.add(name);
      else if (scope === 'global') global.add(name);
    }

    // If roadmap lacks explicit tags, we fallback to the global/hybrid defaults; rest = tenant
    return { tenant, hybrid, global };
  } catch {
    return { tenant: new Set(), hybrid: new Set(), global: new Set() };
  }
}

function scopeFor(model, scopesFromRoadmap) {
  const { tenant, hybrid, global } = scopesFromRoadmap;

  if (global.has(model) || GLOBAL_SET_FALLBACK.has(model)) return 'Global';
  if (hybrid.has(model) || HYBRID_SET_FALLBACK.has(model)) return 'Hybrid';
  if (tenant.has(model)) return 'Tenant';
  // default to Tenant
  return 'Tenant';
}

function listPrismaFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.prisma'))
    .map(f => path.join(dir, f));
}

function parseModels(content) {
  // naive but effective block capture: model Name { ... }
  const rx = /model\s+([A-Za-z0-9_]+)\s*\{([\s\S]*?)\}/g;
  const out = [];
  let m;
  while ((m = rx.exec(content)) !== null) {
    out.push({ name: m[1], body: m[2], start: m.index, end: rx.lastIndex });
  }
  return out;
}

function hasTenantRelation(body) {
  return /[\r\n]\s*tenant\s+Tenant\s+@relation\s*\(.*fields:\s*\[\s*tenantId\s*\]/.test(body);
}

function hasTenantIdField(body) {
  return /[\r\n]\s*tenantId\s+\w+\s+@db\.Uuid/.test(body);
}

function insertRelationAfterTenantId(body, relationLine = RELATION_LINE) {
  const lines = body.split(/\r?\n/);
  const idx = lines.findIndex(l => /\btenantId\b/.test(l));
  if (idx === -1) return { changed: false, newBody: body };

  // Determine indentation (reuse tenantId line leading spaces)
  const matchIndent = lines[idx].match(/^(\s*)/);
  const indent = matchIndent ? matchIndent[1] : '  ';
  const lineToInsert = indent + relationLine;

  // If next line already has 'tenant Tenant', avoid duplicate
  if (idx + 1 < lines.length && /tenant\s+Tenant\s+@relation/.test(lines[idx + 1])) {
    return { changed: false, newBody: body };
  }
  // If relation exists elsewhere, skip
  if (hasTenantRelation(body)) return { changed: false, newBody: body };

  lines.splice(idx + 1, 0, lineToInsert);
  return { changed: true, newBody: lines.join('\n') };
}

function patchFile(filePath, scopes) {
  const original = fs.readFileSync(filePath, 'utf8');
  const models = parseModels(original);
  if (models.length === 0) return { filePath, changed: false, messages: ['no models'] };

  let changedAny = false;
  const messages = [];
  let output = original;
  // Offset adjustment as we mutate string segments
  let delta = 0;

  models.forEach((m) => {
    const scope = scopeFor(m.name, scopes);
    if (scope === 'Global') return;

    // recompute slice region with delta
    const start = m.start + delta;
    const end = m.end + delta;
    const fullModel = output.slice(start, end);

    const match = fullModel.match(/model\s+[A-Za-z0-9_]+\s*\{([\s\S]*?)\}$/);
    if (!match) return;

    const body = match[1];
    if (!hasTenantIdField(body)) {
      messages.push(`WARN ${path.basename(filePath)}:${m.name} -> missing tenantId field (skipped)`);
      return;
    }
    if (hasTenantRelation(body)) {
      messages.push(`OK   ${path.basename(filePath)}:${m.name} -> tenant relation already present`);
      return;
    }

    const { changed, newBody } = insertRelationAfterTenantId(body);
    if (!changed) {
      messages.push(`SKIP ${path.basename(filePath)}:${m.name} -> could not insert (verify formatting)`);
      return;
    }

    // rebuild model block
    const modelHeader = fullModel.slice(0, fullModel.indexOf('{') + 1);
    const modelTail = '}';
    const newModel = modelHeader + '\n' + newBody + '\n' + modelTail;

    // replace in output
    output = output.slice(0, start) + newModel + output.slice(end);
    delta += (newModel.length - fullModel.length);

    changedAny = true;
    messages.push(`FIX  ${path.basename(filePath)}:${m.name} -> tenant relation inserted`);
  });

  if (changedAny && write) {
    fs.writeFileSync(filePath, output, 'utf8');
  }
  return { filePath, changed: changedAny, messages };
}

(function main() {
  console.log(`▶ Add tenant relation to Tenant/Hybrid models`);
  console.log(`  prismaDir: ${prismaDir}`);
  console.log(`  roadmap:   ${roadmapPath}`);
  console.log(`  mode:      ${write ? 'WRITE' : 'DRY-RUN'}`);

  const scopes = readRoadmapScopes(roadmapPath);
  // fallback hint (we still use defaults implicitly in scopeFor)

  const files = listPrismaFiles(prismaDir);
  if (files.length === 0) {
    console.error(`No .prisma files found under ${prismaDir}`);
    process.exit(1);
  }

  let touched = 0;
  const allMsgs = [];
  for (const file of files) {
    const res = patchFile(file, scopes);
    if (res.changed) touched++;
    allMsgs.push(...res.messages);
  }

  console.log(`\nSummary: ${touched} file(s) changed${write ? '' : ' (DRY-RUN)'}.`);
  console.log(allMsgs.map(m => '  ' + m).join('\n'));
  if (!write) {
    console.log(`\nRun again with --write to persist changes, then run: npx prisma format`);
  }
})();
