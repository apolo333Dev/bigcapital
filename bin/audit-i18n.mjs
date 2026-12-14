import fs from 'node:fs';
import path from 'node:path';

/**
 * Extracts interpolation variable names from a translation string,
 * properly handling nested ICU plural/select blocks.
 */
function extractPlaceholders(input) {
  if (typeof input !== 'string') return [];
  const vars = [];
  let i = 0;
  while (i < input.length) {
    if (input[i] === '{') {
      if (input[i + 1] === '{') {
        const end = input.indexOf('}}', i + 2);
        if (end !== -1) {
          vars.push(input.slice(i + 2, end).trim());
          i = end + 2;
          continue;
        }
      }
      let depth = 1;
      let j = i + 1;
      while (j < input.length && depth > 0) {
        if (input[j] === '{') depth++;
        else if (input[j] === '}') depth--;
        j++;
      }
      const inner = input.slice(i + 1, j - 1);
      const commaIdx = inner.indexOf(',');
      if (commaIdx !== -1) {
        const varName = inner.slice(0, commaIdx).trim();
        if (varName) vars.push(varName);
        const rest = inner.slice(commaIdx + 1);
        // Extract variables inside ICU branches (skipping branch text braces).
        const icuMatch = rest.match(/^\s*(plural|select|selectordinal)\s*,/);
        if (icuMatch) {
          let k = icuMatch[0].length;
          while (k < rest.length) {
            if (rest[k] === '{') {
              let bDepth = 1;
              let m = k + 1;
              while (m < rest.length && bDepth > 0) {
                if (rest[m] === '{') bDepth++;
                else if (rest[m] === '}') bDepth--;
                m++;
              }
              const branchContent = rest.slice(k + 1, m - 1);
              vars.push(...extractPlaceholders(branchContent));
              k = m;
            } else {
              k++;
            }
          }
        }
      } else {
        const varName = inner.trim();
        if (varName) vars.push(varName);
      }
      i = j;
    } else {
      i++;
    }
  }
  return vars.sort();
}

/**
 * Flattens nested JSON objects into dot-delimited key-value pairs.
 */
function flattenJson(obj, prefix = '') {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenJson(v, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

let hasErrors = false;

// 1. Audit Webapp UI JSONs
const webBase = 'packages/webapp/src/lang';
const enWeb = JSON.parse(fs.readFileSync(path.join(webBase, 'en/index.json'), 'utf8'));

for (const lang of ['pt', 'es']) {
  const trWeb = JSON.parse(fs.readFileSync(path.join(webBase, `${lang}/index.json`), 'utf8'));
  const missing = [];
  const empty = [];
  const varMismatch = [];
  const brandRefs = [];

  for (const [k, enVal] of Object.entries(enWeb)) {
    if (!(k in trWeb)) {
      missing.push(k);
      continue;
    }
    const trVal = trWeb[k];
    if (trVal === '' || trVal === null || trVal === undefined) {
      empty.push(k);
      continue;
    }
    if (typeof enVal === 'string') {
      const pEn = extractPlaceholders(enVal);
      const pTr = extractPlaceholders(trVal);
      if (JSON.stringify(pEn) !== JSON.stringify(pTr)) {
        varMismatch.push({ key: k, en: pEn, [lang]: pTr });
      }
      if (trVal.toLowerCase().includes('bigcapital')) {
        brandRefs.push(k);
      }
    } else if (typeof enVal === 'object' && enVal !== null) {
      const kEn = Object.keys(enVal).sort();
      const kTr = typeof trVal === 'object' && trVal !== null ? Object.keys(trVal).sort() : [];
      if (JSON.stringify(kEn) !== JSON.stringify(kTr)) {
        varMismatch.push({ key: k, en: kEn, [lang]: kTr });
      }
    }
  }

  console.log(`[WEBAPP ${lang}] keys=${Object.keys(trWeb).length}/${Object.keys(enWeb).length} missing=${missing.length} empty=${empty.length} varMismatch=${varMismatch.length} brandRefs=${brandRefs.length}`);
  if (missing.length || empty.length || varMismatch.length || brandRefs.length) {
    hasErrors = true;
    console.error({ missing, empty, varMismatch, brandRefs });
  }
}

// 2. Audit Webapp Yup locales
const enYup = fs.readFileSync(path.join(webBase, 'en/locale.tsx'), 'utf8');
const enYupVars = (enYup.match(/\$\{[^}]+\}/g) || []).sort();
for (const lang of ['pt', 'es']) {
  const trYup = fs.readFileSync(path.join(webBase, `${lang}/locale.tsx`), 'utf8');
  const trYupVars = (trYup.match(/\$\{[^}]+\}/g) || []).sort();
  const match = JSON.stringify(enYupVars) === JSON.stringify(trYupVars);
  console.log(`[WEBAPP YUP ${lang}] placeholders=${trYupVars.length}/${enYupVars.length} match=${match}`);
  if (!match) hasErrors = true;
}

// 3. Audit Server i18n JSONs
const srvBase = 'packages/server/src/i18n';
const enFiles = fs.readdirSync(path.join(srvBase, 'en')).filter((f) => f.endsWith('.json')).sort();

for (const lang of ['pt', 'es']) {
  const missingFiles = [];
  const missingKeys = [];
  const emptyKeys = [];
  const varMismatch = [];
  const brandRefs = [];
  let totalKeys = 0;

  for (const fname of enFiles) {
    const trPath = path.join(srvBase, lang, fname);
    if (!fs.existsSync(trPath)) {
      missingFiles.push(fname);
      continue;
    }
    const enFlat = flattenJson(JSON.parse(fs.readFileSync(path.join(srvBase, 'en', fname), 'utf8')));
    const trFlat = flattenJson(JSON.parse(fs.readFileSync(trPath, 'utf8')));
    totalKeys += Object.keys(enFlat).length;

    for (const [k, enVal] of Object.entries(enFlat)) {
      if (!(k in trFlat)) {
        missingKeys.push(`${fname}:${k}`);
      } else if (trFlat[k] === '' || trFlat[k] === null || trFlat[k] === undefined) {
        emptyKeys.push(`${fname}:${k}`);
      } else {
        const pEn = extractPlaceholders(String(enVal));
        const pTr = extractPlaceholders(String(trFlat[k]));
        if (JSON.stringify(pEn) !== JSON.stringify(pTr)) {
          varMismatch.push({ key: `${fname}:${k}`, en: pEn, [lang]: pTr });
        }
        if (String(trFlat[k]).toLowerCase().includes('bigcapital')) {
          brandRefs.push(`${fname}:${k}`);
        }
      }
    }
  }

  console.log(`[SERVER ${lang}] files=${enFiles.length - missingFiles.length}/${enFiles.length} keys=${totalKeys} missingKeys=${missingKeys.length} empty=${emptyKeys.length} varMismatch=${varMismatch.length} brandRefs=${brandRefs.length}`);
  if (missingFiles.length || missingKeys.length || emptyKeys.length || varMismatch.length || brandRefs.length) {
    hasErrors = true;
    console.error({ missingFiles, missingKeys, emptyKeys, varMismatch, brandRefs });
  }
}

process.exit(hasErrors ? 1 : 0);
