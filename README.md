# Relatório de Validação de Grupos de Pesquisa — PRPGI/IFBA

Aplicação web estática que valida e pontua os grupos de pesquisa do IFBA, com
dashboard gerencial, visão por campus e relatório PDF por grupo.

**Acesso:** <https://prof-davifr.github.io/relatorio-grupos-pesquisa/>

## Desenvolvimento

Requer Node.js. Os dados já estão versionados na raiz.

```bash
npm install
npm start     # http://localhost:8081
npm test
```

| Arquivo | Função |
|---|---|
| `index.html`, `script.js`, `style.css` | Interface, filtros e PDF |
| `dashboard.js` | Dashboard gerencial |
| `criterios.js` | Motor de validação e pontuação |
| `specs-validacao.html` | Especificação dos critérios |
| `data.json` | Período e datas das fontes (só `meta`) |
| `data-groups.json` | Grupos, membros e produções detalhadas |

## Atualizando os dados

Requer o repositório `dashboard-prpgi` ao lado deste.

1. Rode os scrapers (manual, precisa de credenciais) e salve os arquivos em
   `dashboard-prpgi/dados/`:
   - `scraper-SUAPCNPQ/`: XLSX da produção
   - `scraper-DGP/`: CSV dos grupos
2. Gere, sincronize e valide os dados:
   ```bash
   scripts/atualizar-dados.sh --build   # sem --build, usa os dados já gerados
   ```
   A sincronização também completa nomes de servidores, remove duplicatas e
   normaliza os nomes das unidades. Por fim, `remover-dados-pessoais.js` tira o
   nome do líder, o contato do grupo, os alunos e títulos das orientações, e os
   e-mails, CPFs e matrículas citados nos textos.
3. Revise e publique:
   ```bash
   git add data.json data-groups.json
   git commit -m "dados: atualização de DD/MM/AAAA"
   git push
   ```

O GitHub Pages publica cada push na `main` em 1 a 3 minutos (limite de 10 builds por hora).

## Base legal

- [Regulamento Geral dos Grupos de Pesquisa do IFBA](regulamento_dos_grupos_de_pesquisa1.pdf) (CONSEPE)
- Diretório de Grupos de Pesquisa do CNPq (DGP)

## Projetos relacionados

- [dashboard-prpgi](https://github.com/prof-davifr/dashboard-prpgi): gera os dados de entrada
- [scraper-DGP](https://github.com/prof-davifr/scraper-DGP): coleta os dados do DGP/CNPq
