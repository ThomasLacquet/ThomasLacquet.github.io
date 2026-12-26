// Shared logic for the feature catalogue at /start/features (dev only).
// Reads and writes the same content/*.json files as the editor.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
export const readJson = (rel: string): any => JSON.parse(readFileSync(join(root, rel), 'utf8'));
export const writeJson = (rel: string, data: any) => writeFileSync(join(root, rel), JSON.stringify(data, null, 2) + '\n');
export const IDEAS = 'ideas.md';
export const readIdeas = () => (existsSync(join(root, IDEAS)) ? readFileSync(join(root, IDEAS), 'utf8') : '');

// Sections that can be switched on or off (hero and contact are always there).
export const SECTIONS: [string, string][] = [
  ['experience', 'Werkervaring'], ['skills', 'Skills'], ['speaking', 'Lesgeven & spreken'], ['education', 'Opleiding'],
  ['about', 'Persoonlijk'], ['work', 'Cases (geselecteerd werk)'], ['logos', 'Logostrook'],
];

// On/off parts per section. Missing in the file = on.
export const PARTS: [string, string, [string, string][]][] = [
  ['hero', 'Bovenaan', [['showPhoto', 'Profielfoto'], ['showClaim', 'Grote zin met wisselende woorden'], ['showMeta', 'Grijze regel onder de zin'], ['showFacts', 'Bewijsstrook (feiten op één rij)'], ['showLinkedIn', 'LinkedIn-knop']]],
  ['experience', 'Werkervaring', [['showSteps', 'De 6 projectstappen'], ['showDataScience', 'Kaart data science & innovatie'], ['showSectors', 'Sectoren en studietypes'], ['showLogos', "Bedrijfslogo's"], ['showTimeline', 'Tijdlijnlijn links']]],
  ['skills', 'Skills', [['showTools', 'Analyse & dashboarding'], ['showAi', 'AI & nieuwe methodes'], ['showAlso', 'Ook goed in'], ['showLanguages', 'Talen']]],
  ['speaking', 'Lesgeven & spreken', [['showPhoto', 'Hoofdfoto'], ['showCaption', 'Fotobijschrift'], ['showLogos', "Logo's"], ['showBadges', 'Labels (Jaarlijks, 2024…)'], ['showTalkImages', 'Afbeeldingen bij lezingen']]],
  ['education', 'Opleiding', [['showLogos', "Schoollogo's"], ['showText', 'Beschrijvingen'], ['showBullets', 'Opsommingen']]],
  ['about', 'Persoonlijk', [['showPhoto', 'Foto']]],
  ['contact', 'Contact', [['showEmail', 'E-mail'], ['showLinkedIn', 'LinkedIn']]],
];

// Ready-made own sections. Text the owner still has to fill in stays in [CAPITALS].
type Tpl = { id: string; name: string; what: string; en: any; nl: any };
const P = (s: string) => `[${s}]`;
export const TEMPLATES: Tpl[] = [
  {
    id: 'quotes', name: 'Aanbevelingen', what: 'Citaten van collega’s, klanten of docenten, met naam en functie.',
    en: { navLabel: 'Recommendations', eyebrow: 'What others say', title: 'Recommendations', intro: '', blocks: [{ discriminant: 'quotes', value: [{ quote: P('QUOTE FROM A COLLEAGUE OR CLIENT'), name: P('NAME'), role: P('ROLE, COMPANY') }, { quote: P('SECOND QUOTE'), name: P('NAME'), role: P('ROLE, COMPANY') }] }] },
    nl: { navLabel: 'Aanbevelingen', eyebrow: 'Wat anderen zeggen', title: 'Aanbevelingen', intro: '', blocks: [{ discriminant: 'quotes', value: [{ quote: P('CITAAT VAN EEN COLLEGA OF KLANT'), name: P('NAAM'), role: P('FUNCTIE, BEDRIJF') }, { quote: P('TWEEDE CITAAT'), name: P('NAAM'), role: P('FUNCTIE, BEDRIJF') }] }] },
  },
  {
    id: 'cases', name: 'Cases', what: 'Een paar projecten als kaartjes: sector, vraag en wat het opleverde.',
    en: { navLabel: 'Cases', eyebrow: 'Selected work', title: 'A few projects', intro: '', blocks: [{ discriminant: 'cards', value: [{ meta: P('SECTOR · YEAR'), title: P('PROJECT TITLE'), text: P('QUESTION, APPROACH AND WHAT THE CLIENT DID WITH IT') }, { meta: P('SECTOR · YEAR'), title: P('PROJECT TITLE'), text: P('QUESTION, APPROACH AND RESULT') }] }] },
    nl: { navLabel: 'Cases', eyebrow: 'Geselecteerd werk', title: 'Enkele projecten', intro: '', blocks: [{ discriminant: 'cards', value: [{ meta: P('SECTOR · JAAR'), title: P('TITEL VAN HET PROJECT'), text: P('VRAAG, AANPAK EN WAT DE KLANT ERMEE DEED') }, { meta: P('SECTOR · JAAR'), title: P('TITEL VAN HET PROJECT'), text: P('VRAAG, AANPAK EN RESULTAAT') }] }] },
  },
  {
    id: 'certs', name: 'Certificaten & cursussen', what: 'Een lijst met vinkjes: certificaten, cursussen, opleidingen.',
    en: { navLabel: 'Certificates', eyebrow: 'Always learning', title: 'Certificates & courses', intro: '', blocks: [{ discriminant: 'list', value: { title: '', style: 'checks', items: [P('CERTIFICATE · ISSUER · YEAR'), P('COURSE · ISSUER · YEAR')] } }] },
    nl: { navLabel: 'Certificaten', eyebrow: 'Blijven leren', title: 'Certificaten & cursussen', intro: '', blocks: [{ discriminant: 'list', value: { title: '', style: 'checks', items: [P('CERTIFICAAT · ORGANISATIE · JAAR'), P('CURSUS · ORGANISATIE · JAAR')] } }] },
  },
  {
    id: 'pubs', name: 'Publicaties & artikels', what: 'Artikels, blogs of rapporten, met een knop naar de link.',
    en: { navLabel: 'Writing', eyebrow: 'Writing', title: 'Articles & publications', intro: '', blocks: [{ discriminant: 'cards', value: [{ meta: P('PUBLICATION · YEAR'), title: P('TITLE'), text: P('ONE SENTENCE ON WHAT IT IS ABOUT') }] }, { discriminant: 'buttons', value: [{ label: 'Read the article', url: 'https://', style: 'secondary' }] }] },
    nl: { navLabel: 'Publicaties', eyebrow: 'Schrijven', title: 'Artikels & publicaties', intro: '', blocks: [{ discriminant: 'cards', value: [{ meta: P('MEDIUM · JAAR'), title: P('TITEL'), text: P('EEN ZIN OVER WAAR HET OVER GAAT') }] }, { discriminant: 'buttons', value: [{ label: 'Lees het artikel', url: 'https://', style: 'secondary' }] }] },
  },
  {
    id: 'stats', name: 'In cijfers', what: 'Drie of vier kerncijfers groot in beeld (alleen echte cijfers).',
    en: { navLabel: '', eyebrow: 'In numbers', title: 'In numbers', intro: '', blocks: [{ discriminant: 'stats', value: [{ value: P('NUMBER'), label: P('WHAT IT COUNTS') }, { value: P('NUMBER'), label: P('WHAT IT COUNTS') }, { value: P('NUMBER'), label: P('WHAT IT COUNTS') }] }] },
    nl: { navLabel: '', eyebrow: 'In cijfers', title: 'In cijfers', intro: '', blocks: [{ discriminant: 'stats', value: [{ value: P('CIJFER'), label: P('WAT HET TELT') }, { value: P('CIJFER'), label: P('WAT HET TELT') }, { value: P('CIJFER'), label: P('WAT HET TELT') }] }] },
  },
  {
    id: 'timeline', name: 'Tijdlijn', what: 'Mijlpalen onder elkaar, bv. je loopbaan of een project in stappen.',
    en: { navLabel: 'Timeline', eyebrow: 'Milestones', title: 'Timeline', intro: '', blocks: [{ discriminant: 'timeline', value: [{ period: P('YEAR'), title: P('MILESTONE'), text: '' }, { period: P('YEAR'), title: P('MILESTONE'), text: '' }] }] },
    nl: { navLabel: 'Tijdlijn', eyebrow: 'Mijlpalen', title: 'Tijdlijn', intro: '', blocks: [{ discriminant: 'timeline', value: [{ period: P('JAAR'), title: P('MIJLPAAL'), text: '' }, { period: P('JAAR'), title: P('MIJLPAAL'), text: '' }] }] },
  },
];

const withLayout = (x: any) => ({ ...x, layout: { spacing: 'compact', band: 'none' } });

// Every action the catalogue can do. Returns a short Dutch message.
export function apply(a: any): string {
  const s = readJson('content/settings.json');
  switch (a.action) {
    case 'site': {
      s.theme = s.theme ?? {};
      if (a.key === 'cv') s.cv = a.on ? '/Thomas-Lacquet-CV.pdf' : '';
      else if (['showStickyContact', 'showLanguageSwitch'].includes(a.key)) s.theme[a.key] = !!a.on;
      else throw new Error('Onbekende optie');
      writeJson('content/settings.json', s);
      return 'Opgeslagen.';
    }
    case 'background': {
      if (!['charts', 'clusters', 'none'].includes(a.value)) throw new Error('Onbekende achtergrond');
      const h = readJson('content/hero.json');
      h.layout = { ...(h.layout ?? {}), background: a.value };
      writeJson('content/hero.json', h);
      return 'Achtergrond aangepast.';
    }
    case 'section': {
      const ok = SECTIONS.some(([k]) => k === a.key) || /^extra[1-3]$/.test(a.key);
      if (!ok) throw new Error('Onbekende sectie');
      const list: string[] = s.sections ?? [];
      s.sections = a.on ? (list.includes(a.key) ? list : [...list, a.key]) : list.filter((k) => k !== a.key);
      writeJson('content/settings.json', s);
      return a.on ? 'Sectie staat op de pagina (onderaan, versleep ze in de editor bij Instellingen).' : 'Sectie verborgen. De tekst blijft bewaard.';
    }
    case 'part': {
      const sec = PARTS.find(([k]) => k === a.section);
      if (!sec || !sec[2].some(([k]) => k === a.key)) throw new Error('Onbekend onderdeel');
      const f = `content/${a.section}.json`;
      const d = readJson(f);
      d.layout = { ...(d.layout ?? {}), [a.key]: !!a.on };
      writeJson(f, d);
      return 'Opgeslagen.';
    }
    case 'template': {
      const t = TEMPLATES.find((x) => x.id === a.id);
      if (!t) throw new Error('Onbekend sjabloon');
      const en = readJson('content/extras.json');
      const nl = readJson('content/nl/extras.json');
      en.sections = en.sections ?? [];
      nl.sections = nl.sections ?? [];
      if (en.sections.length >= 3) throw new Error('Je hebt al 3 eigen secties. Verwijder er eerst een in de editor (Own sections).');
      while (nl.sections.length < en.sections.length) nl.sections.push({});
      en.sections.push(withLayout(t.en));
      nl.sections.push(t.nl);
      const slot = `extra${en.sections.length}`;
      writeJson('content/extras.json', en);
      writeJson('content/nl/extras.json', nl);
      if (!(s.sections ?? []).includes(slot)) { s.sections = [...(s.sections ?? []), slot]; writeJson('content/settings.json', s); }
      return `"${t.name}" toegevoegd onderaan de pagina. Vul nu de [HOOFDLETTER]-teksten in via de editor (Own sections, en de NL-versie).`;
    }
    case 'ideas': {
      writeFileSync(join(root, IDEAS), String(a.text ?? '').slice(0, 20000));
      return 'Ideeënlijst bewaard. Claude leest ze de volgende keer.';
    }
    default:
      throw new Error('Onbekende actie');
  }
}

// [PLACEHOLDER] texts still left in the content, so nothing half-finished goes online.
export function placeholders(): string[] {
  const files = ['settings', 'hero', 'logos', 'experience', 'work', 'speaking', 'education', 'skills', 'about', 'contact', 'extras'];
  const out: string[] = [];
  for (const lang of ['', 'nl/']) for (const f of files) {
    const rel = `content/${lang}${f}.json`;
    if (!existsSync(join(root, rel))) continue;
    const m = readFileSync(join(root, rel), 'utf8').match(/\[[A-Z0-9][A-Z0-9 ,·'’&\-\/]{2,}\]/g);
    if (m) out.push(`${rel}: ${[...new Set(m)].slice(0, 4).join(', ')}${m.length > 4 ? ' …' : ''}`);
  }
  return out;
}
