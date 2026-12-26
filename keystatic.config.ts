// Editor for the site. Open http://localhost:4321/keystatic while `npm run dev` runs.
// Every page section is a "singleton" stored as a JSON file in /content.
import { config, fields, singleton } from '@keystatic/core';
// The editor menu follows the order of the sections on the page (Settings → Sections on the page).
import site from './content/settings.json';

const text = (label: string, description?: string) => fields.text({ label, description });
const longText = (label: string, description?: string) => fields.text({ label, description, multiline: true });
const list = (label: string, itemLabel = 'Item') =>
  fields.array(fields.text({ label: itemLabel }), { label, itemLabel: (p) => p.value || itemLabel });
// Any JPG, PNG or WebP is fine: oversized photos are shrunk automatically when the site starts or is published.
const image = (label: string, directory = 'public/img', publicPath = '/img/', tip = 'Any JPG, PNG or WebP. Big photos are made smaller automatically.') =>
  fields.image({ label, directory, publicPath, description: tip });
// A group whose short fields sit side by side: spans = 12-column widths per field (missing = full width).
const group = (label: string, f: Record<string, any>, spans: Record<string, number> = {}, description?: string) =>
  fields.object(f, { label, description, layout: Object.keys(f).map((k) => spans[k] ?? 12) });

// Each section gets its own image folder, so files from different sections never overwrite each other.
const logo = (section: string) => ({
  logo: fields.image({ label: 'Logo', directory: `public/logos/${section}`, publicPath: `/logos/${section}/`, description: 'Best: PNG or WebP with a transparent background, about 400 px wide.' }),
  logoHeight: fields.integer({ label: 'Logo height (px)', defaultValue: 32, description: '24–44. Make logos look equally heavy.' }),
});


// Layout controls shown per section under "Layout".
const opt = (label: string, options: [string, string][], defaultValue: string, description?: string) =>
  fields.select({ label, description, defaultValue, options: options.map(([value, l]) => ({ value, label: l })) });
const spacing = () => opt('Space above this section', [['compact', 'Compact (default)'], ['normal', 'Normal'], ['spacious', 'Spacious']], 'compact');
const photoLayout = (defaultPosition: string, defaultAlign: string) => ({
  photoPosition: opt('Photo position', [['left', 'Left of the text'], ['right', 'Right of the text'], ['top', 'Above the text'], ['bottom', 'Below the text']], defaultPosition),
  photoSize: opt('Photo size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], 'm'),
  photoAlign: opt('Photo height next to the text', [['top', 'Higher (top)'], ['center', 'Middle'], ['bottom', 'Lower (bottom)']], defaultAlign, 'Only when the photo is left or right of the text.'),
  photoFocus: opt('Part of the photo to keep in view', [['top', 'Top'], ['center', 'Centre'], ['bottom', 'Bottom']], 'center', 'Shifts the crop up or down.'),
});
// On/off switch for one part of a section (default: shown).
const show = (label: string, description?: string) => fields.checkbox({ label, description, defaultValue: true });
const layout = (extra: Record<string, any> = {}) =>
  fields.object({ spacing: spacing(), ...extra }, { label: 'Layout & on/off', description: 'How this section looks and which parts are shown. Changes nothing in your text.' });

const sectionOptions = [
  { label: 'Logos', value: 'logos' },
  { label: 'Experience', value: 'experience' },
  { label: 'Selected work (cases)', value: 'work' },
  { label: 'Teaching & speaking', value: 'speaking' },
  { label: 'Education', value: 'education' },
  { label: 'Skills', value: 'skills' },
  { label: 'Personal', value: 'about' },
  { label: 'Own section 1', value: 'extra1' },
  { label: 'Own section 2', value: 'extra2' },
  { label: 'Own section 3', value: 'extra3' },
] as const;

const header = { eyebrow: text('Small label above the title'), title: text('Section title') };

// Dutch copies of every section (content/nl/*.json). Only the TEXT there is used on /nl/;
// photos, logos, layout and section order always come from the English version.
const KEYS = ['settings', 'hero', 'logos', 'experience', 'work', 'speaking', 'education', 'skills', 'about', 'contact', 'extras'] as const;
// Page order: hero first, then the sections in the order of settings.json, contact last.
const onPage: string[] = ['hero'];
for (const id of (site as any).sections ?? []) {
  const key = /^extra[1-3]$/.test(id) ? 'extras' : id;
  if (!onPage.includes(key)) onPage.push(key);
}
onPage.push('contact');
const notOnPage = ['logos', 'work', 'experience', 'speaking', 'education', 'skills', 'about', 'extras'].filter((k) => !onPage.includes(k));

// Numbered labels in page order, plus the Dutch copies.
// "Preview" button per section: opens the local site at that section.
const anchor: Record<string, string> = { settings: '', hero: '#top', logos: '', experience: '#experience', work: '#work', speaking: '#speaking', education: '#education', skills: '#skills', about: '#about', contact: '#contact', extras: '#extra1' };
function arrange(s: Record<string, any>) {
  Object.keys(s).forEach((k) => { s[k] = singleton({ ...s[k], previewUrl: `/${anchor[k] ?? ''}` }); });
  onPage.forEach((k, i) => { if (s[k]) s[k] = singleton({ ...s[k], label: `${i + 1}. ${s[k].label}` }); });
  notOnPage.forEach((k) => { if (s[k]) s[k] = singleton({ ...s[k], label: `${s[k].label} (hidden)` }); });
  const nl = Object.fromEntries(
    Object.entries(s).map(([k, v]) => [`${k}_nl`, singleton({ ...v, label: `${v.label.replace(' (hidden)', '')} · NL`, path: `content/nl/${k}`, previewUrl: `/nl/${anchor[k] ?? ''}` })])
  );
  return { ...s, ...nl };
}

export default config({
  storage: { kind: 'local' },
  ui: {
    brand: { name: 'Thomas Lacquet · site' },
    navigation: {
      'Instellingen': ['settings'],
      'Op de pagina, van boven naar onder': onPage as any,
      'Niet op de pagina (zet aan via Instellingen)': notOnPage as any,
      'Nederlands (alleen tekst)': ['settings_nl', ...onPage.map((k) => `${k}_nl`)] as any,
    },
  },
  singletons: arrange({
    settings: singleton({
      label: 'Settings: order, look & Google',
      path: 'content/settings',
      format: { data: 'json' },
      schema: {
        name: text('Your name'),
        role: text('Job title'),
        employer: text('Employer'),
        location: text('Location', 'City only, e.g. "Leuven, Belgium". Never your street address.'),
        email: text('Email'),
        linkedin: text('LinkedIn URL'),
        cv: text('CV download', 'Your CV is made automatically from the text on this site (max. 2 A4, English) every time you publish. Keep "/Thomas-Lacquet-CV.pdf" to show the Download CV buttons; empty this field to hide them. Preview: localhost:4321/cv/'),
        theme: fields.object(
          {
            accent: opt('Accent colour', [['#1F5F99', 'Blue (default)'], ['#1D6670', 'Petrol'], ['#2E6B4F', 'Green'], ['#8A2E3B', 'Burgundy'], ['#5B3A73', 'Plum'], ['#9A4B1C', 'Rust'], ['#16202B', 'Ink (no colour)']], '#1F5F99', 'Links, labels and highlights. Every option is readable on every background.'),
            background: opt('Page background', [['warm', 'Warm paper (default)'], ['white', 'White'], ['cool', 'Cool grey']], 'warm'),
            textSize: opt('Text size', [['s', 'Smaller'], ['m', 'Normal'], ['l', 'Larger']], 'm'),
            titleSize: opt('Title size', [['compact', 'Compact'], ['normal', 'Normal'], ['big', 'Big']], 'normal'),
            showStickyContact: show('Floating contact bar while scrolling'),
            showLanguageSwitch: show('NL/EN switch in the menu'),
          },
          { label: 'Look & site-wide options' }
        ),
        sections: fields.array(
          fields.select({ label: 'Section', options: sectionOptions, defaultValue: 'experience' }),
          {
            label: 'Sections on the page',
            description: 'Drag to reorder. Remove a row to hide that section. Hero is always first, contact always last.',
            itemLabel: (p) => sectionOptions.find((o) => o.value === p.value)?.label ?? p.value,
          }
        ),
        shareImage: image('Share image', 'public/img/settings', '/img/settings/', 'The picture people see when your link is shared on LinkedIn or WhatsApp. Any photo: it is cropped to 1200 × 630 automatically. Empty = the standard image.'),
        seoTitle: text('Google title', 'Shown as the blue link in Google. Keep it under ~65 characters.'),
        seoDescription: longText('Google description', 'Shown under the link in Google. Keep it under ~160 characters.'),
      },
    }),

    hero: singleton({
      label: 'Top (name, intro, buttons)',
      path: 'content/hero',
      format: { data: 'json' },
      schema: {
        roleLine: text('Line under your name'),
        lead: longText('Intro sentence'),
        claim: text('Big sentence (start)', 'The rotating words follow this text, e.g. "I help clients decide with"'),
        claimWords: list('Rotating words (leave empty for a fixed sentence)', 'Word'),
        metaLine: list('Grey line under the sentence', 'Item'),
        facts: fields.array(
          group('Fact', { value: text('Big text', 'Short, e.g. "5 years" or "ING". Only real facts.'), label: text('Small text under it', 'e.g. "in research and analysis"') }, { value: 4, label: 8 }),
          { label: 'Proof strip (max 4 facts on one row)', description: 'Shown under the buttons. Leave empty to hide.', itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}`.trim() || 'Fact' }
        ),
        photo: image('Profile photo', 'public/img/hero', '/img/hero/', 'A portrait with the background removed (PNG) looks best. Shown as a circle.'),
        segments: fields.array(
          fields.object({
            name: text('Segment name', 'Short, e.g. "Research". Shown as a small label above the cluster.'),
            color: opt('Colour', [['blue', 'Blue'], ['ink', 'Dark'], ['ochre', 'Ochre'], ['green', 'Green']], 'blue'),
            items: fields.array(
              fields.object({
                name: text('Item', 'A role, lecture or degree. Shown as one dot; the name itself is not shown.'),
              }),
              { label: 'Items in this segment (max 4)', itemLabel: (p) => p.fields.name.value || 'Item' }
            ),
          }),
          {
            label: 'Background clusters (max 4 segments)',
            description: 'Your CV as a segmentation, drawn faintly behind the hero. Each item becomes a dot in its cluster.',
            itemLabel: (p) => p.fields.name.value || 'Segment',
          }
        ),
        layout: layout({
          avatarSize: opt('Profile photo size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], 'm'),
          showPhoto: show('Show profile photo'),
          showClaim: show('Show the big sentence with rotating words'),
          showMeta: show('Show the grey line under the sentence'),
          showFacts: show('Show the proof strip (facts)'),
          showLinkedIn: show('Show LinkedIn button'),
          background: opt('Background', [['charts', 'Chart changes with the rotating word'], ['clusters', 'Only the clusters'], ['none', 'None']], 'charts', 'Each study type gets its classic chart (JAR, purchase intent, funnel, clusters, tracker, NPS, key drivers). Phones always show only the faint clusters.'),
        }),
      },
    }),

    logos: singleton({
      label: 'Logos',
      path: 'content/logos',
      format: { data: 'json' },
      schema: {
        label: text('Small label'),
        items: fields.array(
          fields.object({
            name: text('Organisation'),
            logo: image('Logo (transparent PNG/WebP)', 'public/logos/strip', '/logos/strip/'),
            height: fields.integer({ label: 'Display height (px)', defaultValue: 32, description: 'Tune so logos look equally heavy. 26–44 works well.' }),
          }),
          { label: 'Logos', itemLabel: (p) => p.fields.name.value || 'Logo' }
        ),
      },
    }),

    experience: singleton({
      label: 'Experience',
      path: 'content/experience',
      format: { data: 'json' },
      schema: {
        ...header,
        haystack: group('Current job', {
            period: text('Period'),
            title: text('Job title'),
            company: text('Company'),
            ...logo('experience'),
            researchTitle: text('Card 1 · title', 'Your research role, e.g. "Quantitative researcher"'),
            intro: longText('Card 1 · text'),
            steps: fields.array(
              group('Step', { name: text('Step'), what: text('Short explanation') }, { name: 5, what: 7 }),
              { label: 'Card 1 · project steps', itemLabel: (p) => p.fields.name.value || 'Step' }
            ),
            panelLabel: text('Card 2 · title', 'e.g. "Data science & innovation team"'),
            panelText: longText('Card 2 · text'),
            panelTags: list('Card 2 · tools you use', 'Write "Tool → what it gives", e.g. "AI tools → faster workflows"'),
            radarLabel: text('Card 2 · line above the trends', 'e.g. "Keeping up with the latest innovations, like:"'),
            radar: list('Card 2 · trends you follow', 'Trend'),
            note: longText('Under the cards · sectors'),
            studyTypes: list('Under the cards · study types (tags)', 'Study type'),
          }, { period: 4, title: 4, company: 4, logo: 8, logoHeight: 4 }, 'Shown as two cards: your research role and your innovation role.'),
        jobs: fields.array(
          group('Job', {
            period: text('Period'),
            title: text('Job title'),
            company: text('Company / context'),
            ...logo('experience'),
            text: longText('Description'),
            items: fields.array(
              fields.object({ title: text('Title'), ...logo('experience'), text: longText('Text') }),
              { label: 'Sub-items (optional)', itemLabel: (p) => p.fields.title.value || 'Item' }
            ),
          }, { period: 4, title: 4, company: 4, logo: 8, logoHeight: 4 }),
          { label: 'Earlier jobs', itemLabel: (p) => `${p.fields.title.value} — ${p.fields.period.value}` }
        ),
        layout: layout({
          showLogos: show('Show company logos'),
          showSteps: show('Show the 6 project steps (Haystack)'),
          showDataScience: show('Show the data science card (Haystack)'),
          showSectors: show('Show sectors and study-type tags (Haystack)'),
          showTimeline: show('Show the timeline line on the left'),
        }),
      },
    }),

    work: singleton({
      label: 'Selected work (cases)',
      path: 'content/work',
      format: { data: 'json' },
      schema: {
        ...header,
        intro: longText('Intro'),
        cases: fields.array(
          fields.object({
            meta: text('Sector · year'),
            title: text('Title'),
            question: longText('Question'),
            approach: longText('Approach'),
            outcome: longText('Outcome'),
            tags: list('Tags', 'Tag'),
            image: image('Image (chart, dashboard…)', 'public/img/work', '/img/work/'),
            placeholder: text('Placeholder text when there is no image'),
          }),
          { label: 'Cases', itemLabel: (p) => p.fields.title.value || 'Case' }
        ),
      },
    }),

    speaking: singleton({
      label: 'Teaching & speaking',
      path: 'content/speaking',
      format: { data: 'json' },
      schema: {
        ...header,
        intro: longText('Intro'),
        talks: fields.array(
          group('Talk', {
            title: text('Title'),
            badge: text('Badge', 'e.g. "Yearly" or a year'),
            text: longText('Text'),
            ...logo('speaking'),
            image: image('Image (optional)', 'public/img/speaking', '/img/speaking/', 'A slide or photo of this talk. Landscape works best.'),
          }, { title: 8, badge: 4, logo: 8, logoHeight: 4 }),
          { label: 'Lectures & talks', itemLabel: (p) => p.fields.title.value || 'Talk' }
        ),
        photo: image('Main photo', 'public/img/speaking', '/img/speaking/', 'A landscape photo of you teaching or presenting.'),
        photoAlt: text('Photo description (for screen readers and Google)'),
        photoCaption: text('Photo caption'),
        layout: layout({ ...photoLayout('left', 'top'), showPhoto: show('Show main photo'), showCaption: show('Show photo caption'), showLogos: show('Show logos'), showBadges: show('Show badges (Yearly, 2024, ...)'), showTalkImages: show('Show images inside talks') }),
      },
    }),

    education: singleton({
      label: 'Education',
      path: 'content/education',
      format: { data: 'json' },
      schema: {
        ...header,
        items: fields.array(
          group('Degree', {
            title: text('Degree'),
            school: text('School'),
            period: text('Period'),
            ...logo('education'),
            text: longText('Description'),
            bullets: list('Bullet points', 'Point'),
          }, { title: 12, school: 6, period: 6, logo: 8, logoHeight: 4 }),
          { label: 'Education', itemLabel: (p) => p.fields.title.value || 'Degree' }
        ),
        layout: layout({ showLogos: show('Show school logos'), showText: show('Show descriptions'), showBullets: show('Show bullet points') }),
      },
    }),

    skills: singleton({
      label: 'Skills',
      path: 'content/skills',
      format: { data: 'json' },
      schema: {
        ...header,
        tools: list('Analysis & dashboarding', 'Tool'),
        ai: list('AI & new methods', 'Item'),
        also: list('Also good at', 'Skill'),
        languages: fields.array(
          group('Language', {
            name: text('Language'),
            level: fields.select({
              label: 'CEFR level',
              defaultValue: 'B2',
              options: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => ({ label: l, value: l })),
            }),
          }, { name: 8, level: 4 }),
          { label: 'Languages', itemLabel: (p) => `${p.fields.name.value} (${p.fields.level.value})` }
        ),
        layout: layout({ showTools: show('Show analysis & dashboarding'), showAi: show('Show AI & new methods'), showAlso: show('Show "Also good at"'), showLanguages: show('Show languages') }),
      },
    }),

    about: singleton({
      label: 'Personal (about)',
      path: 'content/about',
      format: { data: 'json' },
      schema: { ...header, paragraphs: fields.array(fields.text({ label: 'Paragraph', multiline: true }), { label: 'Paragraphs', itemLabel: (p) => p.value.slice(0, 60) || 'Paragraph' }), photo: image('Photo (optional)', 'public/img/about', '/img/about/', 'A personal photo (sport, travel, hobby). Landscape or square.'), photoAlt: text('Photo description (for screen readers and Google)'), layout: layout({ ...photoLayout('right', 'center'), showPhoto: show('Show photo') }) },
    }),

    contact: singleton({
      label: 'Contact',
      path: 'content/contact',
      format: { data: 'json' },
      schema: { ...header, text: longText('Text'), layout: layout({ showEmail: show('Show email'), showLinkedIn: show('Show LinkedIn') }) },
    }),

    // Up to 3 sections of your own, built from blocks. Place them via Settings → "Sections on the page" → "Own section 1/2/3".
    extras: singleton({
      label: 'Own sections (blocks)',
      path: 'content/extras',
      format: { data: 'json' },
      schema: {
        sections: fields.array(
          fields.object({
            navLabel: text('Name in the menu', 'Short, e.g. "Recommendations". Leave empty to keep it out of the menu.'),
            eyebrow: text('Small label above the title'),
            title: text('Section title'),
            intro: longText('Intro (optional)'),
            blocks: fields.blocks(
              {
                text: { label: 'Text', schema: fields.object({ paragraphs: fields.array(fields.text({ label: 'Paragraph', multiline: true }), { label: 'Paragraphs', itemLabel: (p) => p.value.slice(0, 50) || 'Paragraph' }) }) },
                textPhoto: {
                  label: 'Text with photo',
                  schema: fields.object({
                    paragraphs: fields.array(fields.text({ label: 'Paragraph', multiline: true }), { label: 'Paragraphs', itemLabel: (p) => p.value.slice(0, 50) || 'Paragraph' }),
                    photo: image('Photo', 'public/img/extras', '/img/extras/'),
                    photoAlt: text('Photo description (for screen readers and Google)'),
                    photoPosition: opt('Photo position', [['right', 'Right of the text'], ['left', 'Left of the text']], 'right'),
                  }),
                },
                list: {
                  label: 'List',
                  schema: fields.object({
                    title: text('Title above the list (optional)'),
                    style: opt('Style', [['bullets', 'Bullets'], ['checks', 'Check marks'], ['numbers', 'Numbers'], ['chips', 'Tags']], 'bullets'),
                    items: list('Items', 'Item'),
                  }),
                },
                quotes: {
                  label: 'Quotes / recommendations',
                  schema: fields.array(
                    fields.object({ quote: longText('Quote'), name: text('Name'), role: text('Role and company') }),
                    { label: 'Quotes', itemLabel: (p) => p.fields.name.value || 'Quote' }
                  ),
                },
                cards: {
                  label: 'Cards',
                  schema: fields.array(
                    group('Card', { meta: text('Small label (optional)', 'e.g. a year or a sector'), title: text('Title'), text: longText('Text') }, { meta: 4, title: 8 }),
                    { label: 'Cards', itemLabel: (p) => p.fields.title.value || 'Card' }
                  ),
                },
                stats: {
                  label: 'Numbers (key figures)',
                  schema: fields.array(
                    group('Number', { value: text('Number', 'e.g. "120+" or "5". Only real figures.'), label: text('What it counts', 'e.g. "studies delivered"') }, { value: 4, label: 8 }),
                    { label: 'Numbers', itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}`.trim() || 'Number' }
                  ),
                },
                timeline: {
                  label: 'Timeline',
                  schema: fields.array(
                    group('Moment', { period: text('When'), title: text('Title'), text: longText('Text (optional)') }, { period: 4, title: 8 }),
                    { label: 'Moments', itemLabel: (p) => `${p.fields.period.value} · ${p.fields.title.value}` }
                  ),
                },
                buttons: {
                  label: 'Buttons / links',
                  schema: fields.array(
                    group('Button', { label: text('Button text'), url: text('Link', 'Full address, e.g. https://… or mailto:…'), style: opt('Style', [['primary', 'Dark'], ['secondary', 'Outline']], 'secondary') }, { label: 4, url: 5, style: 3 }),
                    { label: 'Buttons', itemLabel: (p) => p.fields.label.value || 'Button' }
                  ),
                },
                logoRow: {
                  label: 'Logos',
                  schema: fields.array(
                    group('Logo', { name: text('Name'), logo: fields.image({ label: 'Logo', directory: 'public/logos/extras', publicPath: '/logos/extras/', description: 'PNG or WebP with a transparent background.' }), url: text('Link (optional)') }, { name: 4, logo: 4, url: 4 }),
                    { label: 'Logos', itemLabel: (p) => p.fields.name.value || 'Logo' }
                  ),
                },
              },
              { label: 'Blocks', description: 'Add blocks in the order you want them on the page.' }
            ),
            layout: layout({ band: opt('Background', [['none', 'Same as page'], ['band', 'Light band'], ['sand', 'Sand']], 'none') }),
          }),
          { label: 'Own sections (max 3)', description: 'Section 1 = "Own section 1" in Settings → Sections on the page.', itemLabel: (p) => p.fields.title.value || 'Section' }
        ),
      },
    }),
  }),
});
