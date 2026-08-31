import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { readJson } from './lib/read-json.mjs';

const mainModulePath = fileURLToPath(import.meta.url);
const sections = ['privacy', 'support'];

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderParagraphs(lines) {
  return lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('\n');
}

function renderLinks(locale) {
  return `
    <div class="link-row">
      <a class="button-link" href="./privacy/${locale}/">Privacy policy</a>
      <a class="button-link" href="./support/${locale}/">Support</a>
    </div>
  `;
}

function renderLocaleTable(locales) {
  const rows = locales
    .map(
      (locale) => `
        <tr>
          <td><strong>${escapeHtml(locale)}</strong></td>
          <td><a href="./privacy/${locale}/">Privacy</a></td>
          <td><a href="./support/${locale}/">Support</a></td>
        </tr>
      `,
    )
    .join('\n');

  return `
    <section class="locale-list">
      <h2>Available locale routes</h2>
      <p class="muted">Use these links directly in the Chrome Web Store support and privacy fields.</p>
      <table class="locale-table">
        <thead>
          <tr>
            <th>Locale</th>
            <th>Privacy</th>
            <th>Support</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </section>
  `;
}

function renderPage(template, { assetPath, body, description, lang, lede, title }) {
  return template
    .replaceAll('{{assetPath}}', assetPath)
    .replaceAll('{{body}}', body)
    .replaceAll('{{description}}', escapeHtml(description))
    .replaceAll('{{lang}}', lang)
    .replaceAll('{{lede}}', escapeHtml(lede))
    .replaceAll('{{title}}', escapeHtml(title));
}

export async function buildPages() {
  const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
  const siteContent = await readJson(new URL('../content/source/site-content.json', import.meta.url));
  const template = await readFile(new URL('../site/templates/layout.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../site/templates/page.css', import.meta.url), 'utf8');
  const targetRoot = new URL('../docs/site/', import.meta.url);

  await rm(targetRoot, { recursive: true, force: true });
  await mkdir(targetRoot, { recursive: true });
  await writeFile(new URL('page.css', targetRoot), css);

  const homeBody = `
    <section class="card-grid stack">
      <section class="card">
        <h2>Default public routes</h2>
        <p>${escapeHtml(siteContent.homeIntro)}</p>
        ${renderLinks(config.defaultLocale)}
      </section>
      ${renderLocaleTable(config.locales)}
    </section>
  `;

  await writeFile(
    new URL('index.html', targetRoot),
    renderPage(template, {
      assetPath: '.',
      body: homeBody,
      description: siteContent.siteDescription,
      lang: config.defaultLocale,
      lede: siteContent.homeIntro,
      title: siteContent.homeTitle,
    }),
  );

  for (const locale of config.locales) {
    for (const section of sections) {
      const title = section === 'privacy' ? siteContent.privacyTitle : siteContent.supportTitle;
      const bodyLines = section === 'privacy' ? siteContent.privacyBody : siteContent.supportBody;
      const targetDir = new URL(`../docs/site/${section}/${locale}/`, import.meta.url);

      await mkdir(targetDir, { recursive: true });
      await writeFile(
        new URL('index.html', targetDir),
        renderPage(template, {
          assetPath: '../..',
          body: `<section class="card">${renderParagraphs(bodyLines)}</section>`,
          description: siteContent.siteDescription,
          lang: locale,
          lede: siteContent.siteDescription,
          title,
        }),
      );
    }
  }

  const dbaPages = {
    privacy: {
      body: `<section class="card">${renderParagraphs([
        'Nordic Night for DBA.dk applies a dark theme to dba.dk.',
        'The extension does not collect, transmit, sell, or share personal data.',
        'It stores only a local on and off preference in Chrome extension storage.',
      ])}</section>`,
      title: 'Nordic Night for DBA.dk — Privacy Policy',
    },
    support: {
      body: `<section class="card">${renderParagraphs([
        'For support, use the repository issue tracker or the contact link published with the release.',
        'The main product experience does not require account login.',
      ])}</section>`,
      title: 'Nordic Night for DBA.dk — Support',
    },
  };

  for (const [section, page] of Object.entries(dbaPages)) {
    const targetDir = new URL(`../docs/site/dba/${section}/en/`, import.meta.url);
    await mkdir(targetDir, { recursive: true });
    await writeFile(
      new URL('index.html', targetDir),
      renderPage(template, {
        assetPath: '../../..',
        body: page.body,
        description: siteContent.siteDescription,
        lang: 'en',
        lede: siteContent.siteDescription,
        title: page.title,
      }),
    );
  }

  const dbaRoot = new URL('../docs/site/dba/', import.meta.url);
  await mkdir(dbaRoot, { recursive: true });
  await writeFile(
    new URL('index.html', dbaRoot),
    renderPage(template, {
      assetPath: '..',
      body: `
        <section class="card">
          <h2>Nordic Night for DBA.dk</h2>
          <p>Public information and support for the Nordic Night dark theme extension for dba.dk.</p>
          ${renderLinks('en')}
        </section>
      `,
      description: 'Public information and support for Nordic Night for DBA.dk.',
      lang: 'en',
      lede: 'Nordic Night for DBA.dk',
      title: 'Nordic Night for DBA.dk',
    }),
  );

  return {
    locales: config.locales,
    root: fileURLToPath(targetRoot),
  };
}

if (process.argv[1] === mainModulePath) {
  const report = await buildPages();
  console.log(`built public pages for ${report.locales.length} locales`);
}
