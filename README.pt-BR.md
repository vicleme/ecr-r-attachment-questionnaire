# ecr-r-attachment-questionnaire

[English](README.md) | **Português (Brasil)**

Um pequeno app web para responder ao **ECR-R** (Experiences in Close Relationships, Revised), um questionário de autorrelato com 36 itens sobre apego adulto em relacionamentos amorosos, e ver o resultado na hora.

- Roda 100% no navegador. Sem backend, sem contas, sem analytics. As respostas nunca saem do dispositivo.
- Dois idiomas: English e Português (Brasil).
- Uma afirmação por tela, ordem embaralhada opcional e retomada de onde você parou.
- Resultado em duas médias (**ansiedade** e **evitação** de apego, de 1 a 7) marcadas num plano, com uma leitura em linguagem simples.
- Exporte as respostas em JSON, copie um resumo curto ou imprima.

> **Isto não é uma ferramenta de diagnóstico.** É um retrato, baseado no autorrelato, de como você se vê nos relacionamentos próximos. O resultado pode mudar com o contexto e com o tempo, e não substitui uma avaliação profissional.

## Como o resultado é calculado

A pontuação segue as informações publicadas junto com o instrumento:

- Os itens 1 a 18 formam a escala de ansiedade e os itens 19 a 36, a de evitação.
- Cada item é respondido de 1 (discordo totalmente) a 7 (concordo totalmente).
- Os itens 9 e 11 (ansiedade) e os itens 20, 22, 26, 27, 28, 29, 30, 31, 33, 34, 35 e 36 (evitação) têm pontuação invertida: a resposta `x` vira `8 - x`.
- A nota de cada escala é a média dos seus 18 itens.

As quatro regiões da tela de resultado (seguro, ansioso, evitativo, temeroso-evitativo) são uma divisão ilustrativa do plano no ponto médio da escala (4). A pesquisa sugere que o apego é mais bem descrito pelas duas notas contínuas do que por tipos fixos, e não existem pontos de corte oficiais para o ECR-R, então leve os rótulos com leveza.

## Rodar localmente

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm test         # testes de pontuação e de traduções
npm run build    # site estático em dist/
```

Requer Node 18 ou mais novo.

## Deploy

O build é um site estático com caminhos relativos, então funciona no GitHub Pages e no Netlify.

- **GitHub Pages:** o workflow já está em `.github/workflows/deploy.yml`. Nas configurações do repositório, escolha "GitHub Actions" como fonte do Pages e faça push na `main`.
- **Netlify:** comando de build `npm run build`, diretório de publicação `dist`.

## Estrutura do projeto

```
src/
  items.js        estrutura dos itens (escala e pontuação invertida)
  scoring.js      médias, níveis e regiões
  chart.js        gráfico SVG do plano ansiedade x evitação
  i18n.js         detecção de idioma e busca de textos
  main.js         telas e eventos
  locales/        en.json e pt-BR.json (textos da interface e os 36 itens)
tests/            testes de pontuação e de consistência das traduções
```

## Traduções

O texto em pt-BR é uma **tradução não oficial** feita para este projeto e **não passou por validação psicométrica**. Existem adaptações brasileiras validadas da família ECR, por exemplo:

- Shiramizu, V. K. M., Natividade, J. C., & Lopes, F. A. (2013). Evidências de validade do Experience in Close Relationships (ECR) Inventory para o Brasil. *Estudos de Psicologia, 18*(3), 457-465.
- Natividade, J. C., & Shiramizu, V. K. M. (2015). Uma medida de apego: versão brasileira da Experiences in Close Relationship Scale, Reduzida (ECR-R-Brasil). *Psicologia USP, 26*(3), 484-494.

Melhorias e novos idiomas são bem-vindos, veja o [CONTRIBUTING.md](CONTRIBUTING.md).

## Créditos e licenças

- O instrumento é de Fraley, R. C., Waller, N. G., & Brennan, K. A. (2000). An item response theory analysis of self-report measures of adult attachment. *Journal of Personality and Social Psychology, 78*, 350-365. Os itens originais e as informações de pontuação são publicados por R. Chris Fraley: <https://labs.psychology.illinois.edu/~rcfraley/measures/ecrritems.htm>.
- Este projeto não é afiliado nem endossado pelos autores do instrumento. Os itens do questionário pertencem aos autores e estão incluídos para uso educacional e sem fins comerciais. Se você pretende usar isto em pesquisa ou em prática clínica, confira os termos dos autores e use uma versão validada do instrumento.
- O código-fonte é distribuído sob a [Licença MIT](LICENSE), que cobre apenas o código, não o instrumento.
