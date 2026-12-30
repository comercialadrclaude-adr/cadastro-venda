'use strict';
// A pasta vem da Central de links: nada de escolher pasta nas páginas, e o armazenamento combinado não muda de nome.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ler = (n) => fs.readFileSync(path.join(__dirname, '..', n), 'utf8');
const P = require('../js/pasta-do-painel.js');
const pasta = (name, ...filhos) => ({ kind: 'directory', name, async *entries() { for (const f of filhos) yield [f.name, f]; } });

test('sem seletor de pasta nas duas páginas', () => {
  for (const n of ['index.html', 'vcg.html', 'js/app.js']) assert.doesNotMatch(ler(n), /showDirectoryPicker|webkitdirectory|Trocar pasta|Carregar pasta/, n);
  assert.match(ler('js/pasta-do-painel.js'), /BANCO = "aguas_central_pasta", LOJA = "pasta", CHAVE = "raiz"/);
});

test('acha a pasta Cadastro e Venda pelo nome, até 3 níveis, sem pegar a de outro painel', async () => {
  const raiz = pasta('OneDrive', pasta('Pós-Corte'), pasta('Dashboard Executivo Interior', pasta('Cadastro e Venda')), pasta('Interior', pasta('CADASTRO_VENDA 2026')));
  assert.equal((await P.acha(raiz, 'cadastro_venda')).caminho, 'Interior/CADASTRO_VENDA 2026');
  assert.equal(await P.acha(pasta('OneDrive', pasta('SAC')), 'cadastro_venda'), null);
});
