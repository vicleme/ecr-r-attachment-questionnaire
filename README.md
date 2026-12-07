# ecr-r-attachment-questionnaire

**English** | [Português (Brasil)](README.pt-BR.md)

A small web app to answer the **ECR-R** (Experiences in Close Relationships, Revised), a 36-item self-report questionnaire of adult romantic attachment, and see the result right away.

- Runs 100% in the browser. No backend, no accounts, no analytics. Answers never leave the device.
- Two languages: English and Português (Brasil).
- One statement per screen, optional shuffled order, resume where you stopped.
- Result as two average scores (attachment-related **anxiety** and **avoidance**, 1 to 7) plotted on a plane, with a plain-language reading.
- Export the answers as JSON, copy a short summary, or print.

> **This is not a diagnostic tool.** It is a self-report snapshot of how you see yourself in close relationships. The result can change with context and over time, and it does not replace a professional assessment.

## How the result is computed

The scoring follows the information published with the instrument:

- Items 1 to 18 form the anxiety scale, items 19 to 36 the avoidance scale.
- Each item is answered from 1 (strongly disagree) to 7 (strongly agree).
- Items 9 and 11 (anxiety) and items 20, 22, 26, 27, 28, 29, 30, 31, 33, 34, 35 and 36 (avoidance) are reverse keyed: the answer `x` becomes `8 - x`.
- Each scale score is the mean of its 18 items.

The four regions shown on the result screen (secure, anxious, avoidant, fearful-avoidant) are an illustrative split of the plane at the scale midpoint (4). Research suggests attachment is better described by the two continuous scores than by fixed types, and there are no official cutoffs for the ECR-R, so treat the labels loosely.

## Run locally

```bash
npm install
npm run dev      # development server
npm test         # scoring and translation tests
npm run build    # static site in dist/
```

Requires Node 18 or newer.

## Deploy

The build is a static site with relative paths, so it works on GitHub Pages and Netlify.

- **GitHub Pages:** a workflow is included in `.github/workflows/deploy.yml`. In the repository settings, set Pages to use "GitHub Actions" as the source and push to `main`.
- **Netlify:** build command `npm run build`, publish directory `dist`.

## Project structure

```
src/
  items.js        item structure (scale and reverse keying)
  scoring.js      means, levels and regions
  chart.js        SVG plot of the anxiety x avoidance plane
  i18n.js         language detection and lookup
  main.js         screens and events
  locales/        en.json and pt-BR.json (UI texts and the 36 items)
tests/            scoring tests and translation consistency tests
```

## Translations

The pt-BR text is an **unofficial translation** made for this project and has **not been psychometrically validated**. Brazilian validated adaptations of the ECR family exist, for example:

- Shiramizu, V. K. M., Natividade, J. C., & Lopes, F. A. (2013). Evidências de validade do Experience in Close Relationships (ECR) Inventory para o Brasil. *Estudos de Psicologia, 18*(3), 457-465.
- Natividade, J. C., & Shiramizu, V. K. M. (2015). Uma medida de apego: versão brasileira da Experiences in Close Relationship Scale, Reduzida (ECR-R-Brasil). *Psicologia USP, 26*(3), 484-494.

Improvements and new languages are welcome, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits and licenses

- The instrument is by Fraley, R. C., Waller, N. G., & Brennan, K. A. (2000). An item response theory analysis of self-report measures of adult attachment. *Journal of Personality and Social Psychology, 78*, 350-365. Original items and scoring information are published by R. Chris Fraley: <https://labs.psychology.illinois.edu/~rcfraley/measures/ecrritems.htm>.
- This project is not affiliated with or endorsed by the instrument's authors. The questionnaire items belong to their authors and are included for non-commercial, educational use. If you plan to use this in research or clinical work, check the authors' terms and use a validated version of the instrument.
- The source code is released under the [MIT License](LICENSE), which covers the code only, not the instrument.
