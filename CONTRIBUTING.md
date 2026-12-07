# Contributing / Contribuindo

## English

### Improve a translation

The texts live in `src/locales/`. Each file has the same shape as `en.json`:

- `ui`: interface texts, readings and notices.
- `items`: the 36 statements, **in the original order** (the position decides the scale and the reverse keying, so never reorder them).

Guidelines:

- Keep the meaning of each statement close to the original. Do not soften or sharpen it.
- Keep placeholders such as `{current}` and `{total}` exactly as they are.
- Do not use em dashes in texts. Commas, colons or periods work better.
- If you change gendered wording, keep it consistent across all 36 items.

### Add a language

1. Copy `src/locales/en.json` to `src/locales/<code>.json` (for example `es.json`) and translate it. Set `meta.name` and `meta.short`.
2. Register it in `src/i18n.js` (import it and add it to `LOCALES`).
3. Run `npm test`. The tests check that the new file has 36 items, the same keys as `en.json`, the same placeholders, and no empty strings.

Please mention in your pull request whether the translation comes from a validated version of the ECR-R (and cite it) or is your own.

### Code changes

Scoring lives in `src/scoring.js` and `src/items.js` and is covered by tests. Any change there must come with updated tests and a reference to the published scoring information.

## Português (Brasil)

### Melhorar uma tradução

Os textos ficam em `src/locales/`. Cada arquivo tem o mesmo formato do `en.json`:

- `ui`: textos da interface, leituras e avisos.
- `items`: as 36 afirmações, **na ordem original** (a posição define a escala e a pontuação invertida, então nunca mude a ordem).

Orientações:

- Mantenha o sentido de cada afirmação próximo ao original, sem suavizar nem endurecer.
- Mantenha marcadores como `{current}` e `{total}` exatamente como estão.
- Não use travessão nos textos. Vírgula, dois-pontos ou ponto funcionam melhor.
- Se mudar a flexão de gênero, mantenha a mesma escolha nos 36 itens.

### Adicionar um idioma

1. Copie `src/locales/en.json` para `src/locales/<código>.json` (por exemplo `es.json`) e traduza. Defina `meta.name` e `meta.short`.
2. Registre em `src/i18n.js` (importe o arquivo e adicione em `LOCALES`).
3. Rode `npm test`. Os testes conferem se o novo arquivo tem 36 itens, as mesmas chaves do `en.json`, os mesmos marcadores e nenhum texto vazio.

No pull request, diga se a tradução vem de uma versão validada do ECR-R (citando a fonte) ou se é sua.

### Mudanças no código

A pontuação está em `src/scoring.js` e `src/items.js` e é coberta por testes. Qualquer mudança ali precisa de testes atualizados e de referência às informações de pontuação publicadas.
