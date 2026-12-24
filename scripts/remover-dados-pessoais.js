#!/usr/bin/env node
/* Remove dos arquivos publicados os dados pessoais que o site não precisa (LGPD,
 * art. 6º, III). Roda depois de limpar-dados.js, porque a deduplicação de lá usa
 * o texto original das orientações.
 *
 * data-groups.json
 *   - grupos: sai Lider (nome), ViceLider e Contato (e-mail). O líder continua
 *     marcado na lista de membros pelo LiderId.
 *   - orientações: sai o nome do aluno e o título do trabalho, que identifica o
 *     aluno. Ficam o ano, o tipo, o curso e a instituição. A dedupKey, feita com
 *     o texto original, vira um código sequencial.
 *   - demais produções: saem e-mail, CPF e número de matrícula citados no texto.
 * data.json
 *   - só fica `meta`, a única parte que a aplicação lê.
 *
 * Uso: node scripts/remover-dados-pessoais.js [pasta-dos-dados]
 */
'use strict';
const fs = require('fs');
const path = require('path');

const CAMPOS_DO_GRUPO = ['Lider', 'ViceLider', 'Contato'];
const ORIENTACOES = ['concluidas', 'andamento'];

/** 'Aluno. Título. Início: 2018. Tipo (Curso) - Instituição.' → a partir de 'Início:'. */
function resumirOrientacao(texto) {
    const inicio = String(texto || '').search(/Início:\s*\d{4}(?!.*Início:\s*\d{4})/s);
    return inicio < 0 ? '' : String(texto).slice(inicio);
}

/** Troca e-mail, CPF e matrícula por um marcador. */
function ocultarIdentificadores(texto) {
    return String(texto || '')
        .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[e-mail removido]')
        .replace(/\d{3}\.\d{3}\.\d{3}-\d{2}/g, '[CPF removido]')
        .replace(/(cpf\D{0,5})\d{11}/gi, '$1[CPF removido]')
        .replace(/(matr[ií]cula\D{0,5})\d{5,}/gi, '$1[removida]');
}

function removerDosGrupos(dados) {
    for (const g of dados.grupos || []) {
        for (const campo of CAMPOS_DO_GRUPO) delete g[campo];
    }
    for (const [categoria, registros] of Object.entries(dados.producoes || {})) {
        const orientacao = ORIENTACOES.includes(categoria);
        const codigos = new Map();
        for (const r of registros) {
            if (orientacao) {
                r.Publicacao = resumirOrientacao(r.Publicacao);
                if (r.dedupKey) {
                    if (!codigos.has(r.dedupKey)) codigos.set(r.dedupKey, `${categoria}-${codigos.size + 1}`);
                    r.dedupKey = codigos.get(r.dedupKey);
                }
            }
            r.Publicacao = ocultarIdentificadores(r.Publicacao);
        }
    }
    dados.meta = { ...dados.meta, dadosPessoaisRemovidos: true };
    return dados;
}

function reduzirDataJson(dados) {
    return { meta: dados.meta };
}

function main(pasta) {
    const arqGrupos = path.join(pasta, 'data-groups.json');
    const arqDados = path.join(pasta, 'data.json');
    const grupos = JSON.parse(fs.readFileSync(arqGrupos, 'utf8'));
    if (grupos.meta?.dadosPessoaisRemovidos) {
        console.log('Os dados pessoais já foram removidos deste data-groups.json.');
    } else {
        fs.writeFileSync(arqGrupos, JSON.stringify(removerDosGrupos(grupos)));
    }
    fs.writeFileSync(arqDados, JSON.stringify(reduzirDataJson(JSON.parse(fs.readFileSync(arqDados, 'utf8')))));
    console.log('✓ Dados pessoais sem uso removidos de data-groups.json e data.json');
}

if (require.main === module) main(process.argv[2] || path.join(__dirname, '..'));

module.exports = { resumirOrientacao, ocultarIdentificadores, removerDosGrupos, reduzirDataJson };
