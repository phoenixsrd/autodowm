// Teste estático: lê arquivos como texto e só faz parse do JS (vm.Script compila, não executa).
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
let failures = 0;
const check = (name, ok) => { console.log((ok ? 'ok' : 'FALHOU') + ' - ' + name); if (!ok) failures++; };
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
function parseScripts(html, label) {
  const blocks = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  blocks.forEach((code, i) => { try { new vm.Script(code); check(label + ' script ' + i + ' parse', true); } catch (e) { check(label + ' script ' + i + ' parse: ' + e.message, false); } });
}
function parseJsFile(path) { try { new vm.Script(read(path)); check(path + ' parse', true); } catch (e) { check(path + ' parse: ' + e.message, false); } }

const html = read('index.html');
parseScripts(html, 'index.html');
check('sem innerHTML (erro/owner/repo nunca viram HTML)', !html.includes('innerHTML'));
check('mensagem de erro via textContent', html.includes('detail.textContent'));
check('validação owner/repo por regex', html.includes('isValidOwner') && html.includes('isValidRepo') && html.includes('isValidOwnerRepo()'));
check('safeUrl só http/https nos href', html.includes("url.protocol === 'https:'") && html.includes('safeUrl(release.html_url)') && html.includes('safeUrl(asset.browser_download_url)'));
check('paginação com teto e timeout', html.includes('MAX_RELEASE_PAGES') && html.includes('AbortController'));
check('mensagem específica de rate limit', html.includes('Limite de requisições da API do GitHub'));
check('formatBytes acima de GB', html.includes("'TB'") && html.includes("'PB'"));
check('spinner fora do container limpo', html.indexOf('id="loader"') < html.indexOf('id="releases"'));
check('CSP presente', html.includes('Content-Security-Policy'));

if (failures) { console.error(failures + ' falha(s)'); process.exit(1); }
console.log('Todos os testes estáticos passaram.');
