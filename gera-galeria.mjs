// Gera a galeria.html a partir do código do mascote. Uso: node gera-galeria.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

const { acoes: NOMES, epocas: EPOCAS } = JSON.parse(readFileSync(new URL('nomes.json', import.meta.url), 'utf8'))

// cada módulo vira uma função que devolve o que ele exporta: a página roda o código de verdade
const modulo = nome => {
  const js = stripTypeScriptTypes(readFileSync(new URL(`mascote-da-barra/hooks/${nome}.ts`, import.meta.url), 'utf8'))
  const exporta = [...js.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1])
  const corpo = js.replace(/^import (\{.*?\}) from '\.\/(\w+)'/gm, 'const $1 = $2').replace(/^import\b.*$/gm, '').replace(/^export /gm, '')
  return `const ${nome} = (() => {\n${corpo}\nreturn { ${exporta.join(', ')} }\n})()`
}

writeFileSync(new URL('galeria.html', import.meta.url), `<!DOCTYPE html>
<html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Mascote da barra: 42 animações</title>
<style>
body{background:#0c0c0c;color:#c8c8c8;font:14px/1.4 "Segoe UI",system-ui,sans-serif;margin:20px 24px}
header{display:flex;gap:16px;align-items:center;margin-bottom:12px}h1{font-size:18px;font-weight:600;margin:0}
nav{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
button{background:#1c1c1c;color:#ddd;border:1px solid #444;border-radius:6px;padding:5px 12px;font:inherit;cursor:pointer;text-align:left}
button[aria-pressed=true]{border-color:#d7875f;background:#2a1d16}button span{display:block;color:#9a9a9a;font-size:12px}
ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
li{border:1px solid #262626;border-radius:8px;padding:10px 8px 8px;text-align:center}
pre{font:22px/26px "Cascadia Mono",Consolas,monospace;margin:0 auto 6px;width:10ch;height:78px;text-align:left}pre i{color:#555;font-style:normal}b{font-weight:400}
small{color:#8a8a8a;margin-right:5px;font-variant-numeric:tabular-nums}
</style>
<header><h1 id="titulo"></h1><button id="pausa"></button><button id="idioma"></button></header><nav id="nav"></nav><ol id="lista"></ol>
<script>
${['epocas', 'gestos', 'mascote'].map(modulo).join('\n').replace(/<\/script/g, '<\\/script')}
const NOMES = ${JSON.stringify(NOMES)}
const EPOCAS = ${JSON.stringify(EPOCAS)}
const TEXTO = {
  en: { titulo: 'Status bar mascot: 42 animations', hoje: ' (today)', resto: 'rest of the year', ate: ' to ', pausar: 'Pause', rodar: 'Play', outra: ['pt', 'Português'], data: 'en-US' },
  pt: { titulo: 'Mascote da barra: 42 animações', hoje: ' (hoje)', resto: 'resto do ano', ate: ' a ', pausar: 'Pausar', rodar: 'Rodar', outra: ['en', 'English'], data: 'pt-BR' },
}
const pedido = new URLSearchParams(location.search).get('lang')
const lingua = TEXTO[pedido] ? pedido : navigator.language.startsWith('pt') ? 'pt' : 'en'
const texto = TEXTO[lingua]
document.documentElement.lang = texto.data
document.title = titulo.textContent = texto.titulo
idioma.textContent = texto.outra[1]
idioma.onclick = () => { location.href = '?lang=' + texto.outra[0] + location.hash }
const cor = n => { if (n >= 232) { const v = 8 + (n - 232) * 10; return 'rgb(' + [v, v, v] + ')' } n -= 16; const f = v => (v ? 55 + v * 40 : 0); return 'rgb(' + [f((n / 36) | 0), f(((n / 6) | 0) % 6), f(n % 6)] + ')' }
// a primeira linha é a régua do Claude Code: onde ele não desenha, ela aparece
const desenho = ([regua, ...barra]) => [mascote.cells(regua).map(c => (c.char === ' ' ? '<i>─</i>' : '<b style="color:' + cor(+c.color) + (c.back ? ';background:' + cor(+c.back) : '') + '">' + esc(c.char) + '</b>')).join(''), ...barra.map(html)].join('\\n')
const esc = t => t.replace(/[&<>]/g, c => '&#' + c.charCodeAt() + ';')
const html = l => l.replace(/\\x1b\\[38;5;(\\d+)(?:;48;5;(\\d+))?m(.)\\x1b\\[0m/gs, (_, a, b, t) => '<b style="color:' + cor(+a) + (b ? ';background:' + cor(+b) : '') + '">' + esc(t) + '</b>')

// a próxima vez de cada época, ou a atual, procurada dia a dia
const dia = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d }
const vale = (s, n) => { const d = dia(n), ano = d.getFullYear(); return s.isOn(epocas.dayOf(ano, d.getMonth() + 1, d.getDate()), ano) }
const quando = s => { let fim = 0; while (!vale(s, fim)) fim++; let ini = fim; while (vale(s, ini - 1)) ini--; while (vale(s, fim + 1)) fim++; const f = n => dia(n).toLocaleDateString(texto.data); return f(ini) + texto.ate + f(fim) }

const hoje = epocas.seasonOn(new Date())
const looks = [undefined, ...epocas.SEASONS]
const epoca = s => EPOCAS.find(e => e.season === (s?.name ?? null))
const chave = s => epoca(s).file
const pres = Object.keys(gestos.ACTS).map((k, i) => { const li = document.createElement('li'); li.innerHTML = '<pre aria-hidden="true"></pre><small>' + (i + 1) + '</small>' + (NOMES[k]?.[lingua === 'en' ? 0 : 1] ?? k); lista.append(li); return li.firstChild })
let atos, t = 0, roda = !matchMedia('(prefers-reduced-motion: reduce)').matches
const pinta = () => atos.forEach((q, i) => { const f = q[t % q.length]; if (pres[i].quadro !== f) pres[i].innerHTML = pres[i].quadro = f })
const veste = s => {
  atos = Object.values(gestos.ACTS).map((a, i) => { const f = [...a, ...Array(10).fill(gestos.STAND)]; return (s ? epocas.dress(f, s, i) : f).map(p => desenho(mascote.draw(p, s))) })
  for (const b of nav.children) b.setAttribute('aria-pressed', b.dataset.look === chave(s))
  pinta()
}
for (const s of looks) { const b = document.createElement('button'); b.dataset.look = chave(s); b.innerHTML = epoca(s)[lingua] + (s === hoje ? texto.hoje : '') + '<span>' + (s ? quando(s) : texto.resto) + '</span>'; b.onclick = () => { location.hash = chave(s); veste(s) }; nav.append(b) }
const rotulo = () => (pausa.textContent = roda ? texto.pausar : texto.rodar)
pausa.onclick = () => { roda = !roda; rotulo() }
rotulo()
const pedida = decodeURIComponent(location.hash.slice(1))
veste(pedida ? looks.find(s => chave(s) === pedida) : hoje)
setInterval(() => { if (roda) { t++; pinta() } }, mascote.FRAME_MS)
</script></html>
`)
