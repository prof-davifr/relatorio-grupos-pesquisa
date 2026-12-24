'use strict';
const fs = require('fs');
const path = require('path');
const {
    resumirOrientacao, ocultarIdentificadores, removerDosGrupos,
} = require('../scripts/remover-dados-pessoais.js');

const raiz = path.join(__dirname, '..');

describe('remoção de dados pessoais', () => {
    test('a orientação perde o aluno e o título', () => {
        expect(resumirOrientacao('Pessoa Fictícia. Título do trabalho. Início: 2018. Trabalho de Conclusão (Física) - IFBA.'))
            .toBe('Início: 2018. Trabalho de Conclusão (Física) - IFBA.');
        expect(resumirOrientacao('Pessoa Fictícia. Censo. Início: 2010. Início: 2012. Mestrado.')).toBe('Início: 2012. Mestrado.');
        expect(resumirOrientacao('Pessoa Fictícia. Sem ano.')).toBe('');
    });

    test('e-mail, CPF e matrícula saem do texto', () => {
        const t = ocultarIdentificadores('a@exemplo.invalid, matricula 20191234567, CPF: 000.000.000-00, cpf 00000000000');
        expect(t).not.toMatch(/@|\d{5}|000\.000/);
    });

    test('registros duplicados continuam com a mesma chave', () => {
        const orientacao = (dedupKey) => ({ dedupKey, Publicacao: 'X. Y. Início: 2020. Z.' });
        const d = removerDosGrupos({ grupos: [], producoes: { concluidas: [orientacao('a'), orientacao('b'), orientacao('a')] } });
        expect(d.producoes.concluidas.map((r) => r.dedupKey)).toEqual(['concluidas-1', 'concluidas-2', 'concluidas-1']);
    });
});

describe('arquivos publicados', () => {
    const dados = JSON.parse(fs.readFileSync(path.join(raiz, 'data-groups.json'), 'utf8'));

    test('os grupos não trazem nome do líder nem contato', () => {
        const campos = new Set(dados.grupos.flatMap(Object.keys));
        for (const c of ['Lider', 'ViceLider', 'Contato']) expect(campos.has(c)).toBe(false);
    });

    test('as orientações começam pelo início, sem aluno nem título', () => {
        const fora = [...dados.producoes.concluidas, ...dados.producoes.andamento]
            .filter((r) => !/^Início:\s*\d{4}/.test(r.Publicacao));
        expect(fora.length).toBe(0);
    });

    test('nenhum texto traz e-mail ou CPF', () => {
        const achados = Object.values(dados.producoes).flat()
            .filter((r) => /[\w.+-]+@[\w-]+\.\w|\d{3}\.\d{3}\.\d{3}-\d{2}/.test(r.Publicacao));
        expect(achados.length).toBe(0);
    });

    test('data.json só tem meta', () => {
        expect(Object.keys(JSON.parse(fs.readFileSync(path.join(raiz, 'data.json'), 'utf8')))).toEqual(['meta']);
    });
});
