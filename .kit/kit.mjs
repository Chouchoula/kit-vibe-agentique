#!/usr/bin/env node
// kit — CLI de kit-vibe-agentique (Agent Command Center). Aucune dépendance : Node.js >= 18.
import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { log, c, parseArgs, ROOT, t, messageLang, setMessageLang, kitVersion } from './lib/util.mjs';
import { build } from './lib/build.mjs';
import { validate } from './lib/validate.mjs';
import { init } from './lib/init.mjs';
import { setLevel, readProfile, LEVELS, levelLabel, levelUsage } from './lib/security.mjs';
import { runGate, printGate, runScanners, scannerLabel } from './lib/gate.mjs';
import { status, doctor } from './lib/status.mjs';
import { scaffold } from './lib/scaffold.mjs';
import path from 'node:path';

const VERSION = kitVersion();

const helpFr = () => `
${c.bold('kit')} ${c.dim(`v${VERSION}`)} — Agent Command Center

${c.bold('Usage')} : node .kit/kit.mjs <commande> [options]

  ${c.cyan('status')}                       Tableau de bord : équipe, profil, porte, scanners, Git
  ${c.cyan('doctor')}                       Diagnostic de l'environnement (Node, CLIs IA, scanners)
  ${c.cyan('init')} [dossier] [options]     Installe le kit dans un projet (dossier courant par défaut) sans écraser tes fichiers
        --level L1|L2|L3             Niveau de sécurité (défaut : L2)
        --lang fr|en                 Langue des agents, commandes et skills (défaut : fr)
        --update                     Rafraîchit les fichiers gérés par le kit
        --force                      Remplace aussi AGENTS.md, settings, workflow
        --no-workflow                N'ajoute pas le workflow GitHub Actions
  ${c.cyan('security')} [L1|L2|L3]          Affiche ou change le niveau de sécurité
  ${c.cyan('scan')} [--only a,b] [--docker|--no-docker]  Lance les scanners (installés, sinon via Docker) → rapports SARIF
  ${c.cyan('strix')} -- <arguments>       Lance Strix après les mêmes contrôles que le hook (toutes plateformes)
  ${c.cyan('strix-import')} [--run dossier] [--partiel]  Copie le SARIF du dernier run Strix vers security/reports
  ${c.cyan('gate')} [--scan]                Porte de livraison : code 1 si un constat bloque
  ${c.cyan('ux')} [dossier] [--strict]        Scanner d'expérience (accessibilité, formulaires, motifs trompeurs) → ux/rapport-ux.md
  ${c.cyan('new')} skill|agent|commande <nom>  Crée le squelette (français + anglais dans le dépôt du kit)
        --categorie dev|design|security|coordination   --acces read-only|write   --en <nom anglais de la commande>
  ${c.cyan('build')}                        Régénère agents, commandes, skills Claude et inventaire
  ${c.cyan('validate')}                     Vérifie skills, agents, synchronisation et profil
  ${c.cyan('version')}                      Affiche la version

  Messages en anglais : ajoute --lang en · English messages: add --lang en
`;

const helpEn = () => `
${c.bold('kit')} ${c.dim(`v${VERSION}`)} — Agent Command Center

${c.bold('Usage')}: node .kit/kit.mjs <command> [options]

  ${c.cyan('status')}                       Dashboard: team, profile, gate, scanners, Git
  ${c.cyan('doctor')}                       Environment check (Node, AI command-line tools, scanners)
  ${c.cyan('init')} [folder] [options]      Installs the kit in a project (current folder by default) without overwriting your files
        --level L1|L2|L3             Security level (default: L2)
        --lang fr|en                 Language of agents, commands and skills (default: fr)
        --update                     Refreshes the files managed by the kit
        --force                      Also replaces AGENTS.md, settings, workflow
        --no-workflow                Does not add the GitHub Actions workflow
  ${c.cyan('security')} [L1|L2|L3]          Shows or changes the security level
  ${c.cyan('scan')} [--only a,b] [--docker|--no-docker]  Runs the scanners (installed, otherwise through Docker) → SARIF reports
  ${c.cyan('strix')} -- <arguments>         Runs Strix after the same checks as the hook (all platforms)
  ${c.cyan('strix-import')} [--run folder] [--partial]  Copies the SARIF of the last Strix run to security/reports
  ${c.cyan('gate')} [--scan]                Release gate: exit code 1 if a finding blocks
  ${c.cyan('ux')} [folder] [--strict]       Experience scan (accessibility, forms, dark patterns) → ux/rapport-ux.md
  ${c.cyan('new')} skill|agent|command <name>  Creates the skeleton
        --category dev|design|security|coordination   --access read-only|write
  ${c.cyan('build')}                        Rebuilds agents, commands and Claude skills
  ${c.cyan('validate')}                     Checks skills, agents, generated files and profile
  ${c.cyan('version')}                      Prints the version
`;
const help = () => t(helpFr(), helpEn());

async function ask(question) {
  const rl = readline.createInterface({ input: stdin, output: stdout });
  try { return (await rl.question(question)).trim(); } finally { rl.close(); }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const [cmd, ...rest] = args._;
  // « strix » transmet ses arguments tels quels : --lang n'y est pas une option du kit.
  if (args.lang && cmd !== 'strix') setMessageLang(String(args.lang).toLowerCase());
  switch (cmd) {
    case undefined:
    case 'help':
      console.log(help());
      return 0;
    case 'version':
      console.log(VERSION);
      return 0;
    case 'new': {
      const [type, nom] = rest;
      try {
        const crees = scaffold(type, nom, { categorie: args.categorie || args.category, acces: args.acces || args.access, en: args.en });
        for (const f of crees) log.ok(t(`créé : ${f}`, `created: ${f}`));
        log.info(t('Remplace chaque « À COMPLÉTER » / « TO COMPLETE », ajoute au moins un cas dans .kit/evals/declenchement.json (et sa traduction) pour une skill, puis : npm run check', 'Replace every "TO COMPLETE", then run: node .kit/kit.mjs build && node .kit/kit.mjs validate'));
        return 0;
      } catch (e) { log.err(e.message); return 1; }
    }
    case 'build':
      build();
      return 0;
    case 'validate': {
      const { errors, warnings, stats } = validate();
      for (const w of warnings) log.warn(w);
      for (const e of errors) log.err(e);
      if (errors.length) { log.err(t(`${errors.length} erreur(s).`, `${errors.length} error(s).`)); return 1; }
      log.ok(t(`Kit valide : ${stats.agents} agents, ${stats.skills} skills, ${stats.commands} commandes (${warnings.length} avertissement(s)).`, `Kit valid: ${stats.agents} agents, ${stats.skills} skills, ${stats.commands} commands (${warnings.length} warning(s)).`));
      return 0;
    }
    case 'init': {
      // Sans dossier : le dossier courant (cas de « npx kit-vibe-agentique init » lancé dans le projet).
      const target = rest[0] || process.cwd();
      if (!rest[0] && path.resolve(target) === ROOT) { log.err(t('Indique le dossier du projet : node .kit/kit.mjs init ../mon-projet', 'Give the project folder: node .kit/kit.mjs init ../my-project')); return 1; }
      const level = args.level ? String(args.level).toUpperCase() : undefined;
      if (level && !LEVELS[level]) { log.err(t('Niveau attendu : L1, L2 ou L3', 'Expected level: L1, L2 or L3')); return 1; }
      const lang = args.lang ? String(args.lang).toLowerCase() : undefined;
      if (lang && !['fr', 'en'].includes(lang)) { log.err(t('Langue attendue : fr ou en', 'Expected language / langue attendue: fr, en')); return 1; }
      const done = init(target, { force: !!args.force, update: !!args.update, level, lang, workflow: !args['no-workflow'] });
      log.info(done.lang === 'en'
        ? 'Next step: open the project in your AI tool and run the /start command.'
        : 'Étape suivante : ouvre le projet dans ton outil IA et lance la commande /demarrer.');
      return 0;
    }
    case 'security': {
      let level = rest[0] ? String(rest[0]).toUpperCase() : null;
      if (!level && stdin.isTTY && !args.show) {
        console.log(Object.entries(LEVELS).map(([k], i) => `  ${i + 1} - ${k} ${levelLabel(k)}${t(' :', ':')} ${levelUsage(k)}`).join('\n'));
        const a = await ask(t('Ton choix [1/2/3, Entrée = garder le niveau actuel] : ', 'Your choice [1/2/3, Enter = keep the current level]: '));
        level = { 1: 'L1', 2: 'L2', 3: 'L3' }[a] || null;
      }
      if (level) {
        if (!LEVELS[level]) { log.err(t('Niveau attendu : L1, L2 ou L3', 'Expected level: L1, L2 or L3')); return 1; }
        const p = setLevel(level);
        log.ok(t(`Profil actif : ${p.profile} — ${levelLabel(p.profile)}. Autorisation de tests actifs conservée : ${p.authorization.active_testing ? 'oui' : 'non'}.`,
          `Active profile: ${p.profile} — ${levelLabel(p.profile)}. Active test authorisation kept: ${p.authorization.active_testing ? 'yes' : 'no'}.`));
      } else {
        const p = readProfile();
        log.info(`${t('Profil actif :', 'Active profile:')} ${c.bold(p.profile)} — ${levelLabel(p.profile)}`);
        console.log(JSON.stringify(p.release_gates, null, 2));
      }
      return 0;
    }
    case 'ux': {
      const { ecrireRapportUx } = await import('./lib/ux-scan.mjs');
      const en = messageLang() === 'en';
      const cible = path.resolve(rest[0] || process.cwd());
      const constats = ecrireRapportUx(cible, { lang: en ? 'en' : 'fr' });
      const bloquants = constats.filter((x) => x.gravite >= 4).length;
      for (const x of constats.slice(0, 12)) (x.gravite >= 4 ? log.err : x.gravite === 3 ? log.warn : log.info)(`${x.regle} ${x.fichier}:${x.ligne} — ${x.titre}`);
      if (constats.length > 12) log.info(en ? `… and ${constats.length - 12} more` : `… et ${constats.length - 12} autre(s)`);
      log.ok(en ? `Experience scan: ${constats.length} lead(s), ${bloquants} blocking. Report: ux/rapport-ux.md`
        : `Scanner d'expérience : ${constats.length} indice(s), dont ${bloquants} bloquant(s). Rapport : ux/rapport-ux.md`);
      return args.strict && bloquants ? 1 : 0;
    }
    case 'scan': {
      const only = args.only ? String(args.only).split(',') : undefined;
      const docker = args.docker ? 'force' : args['no-docker'] ? 'never' : 'auto';
      const en = messageLang() === 'en';
      const res = runScanners({ only, docker });
      for (const r of res) {
        if (r.status === 'ok') {
          const via = r.via === 'docker' ? (en ? ' (via Docker)' : ' (via Docker)')
            : r.via === 'kit' ? (en ? ` (built into the kit, ${r.count} lead(s))` : ` (intégré au kit, ${r.count} indice(s))`) : '';
          log.ok(en ? `${scannerLabel(r.name)}: report written${via}` : `${r.name} : rapport écrit${via}`);
        } else if (r.status === 'ignoré') log.info(en ? `${scannerLabel(r.name)}: skipped (not a Git repository)` : `${r.name} : ignoré (pas un dépôt Git)`);
        else if (r.status === 'absent') log.info(en ? `${scannerLabel(r.name)}: not installed, and Docker unavailable` : `${r.name} : non installé, et Docker indisponible`);
        else log.err(en ? `${scannerLabel(r.name)}: failed (code ${r.code}) ${r.stderr}` : `${r.name} : échec (code ${r.code}) ${r.stderr}`);
      }
      const external = res.filter((r) => r.via !== 'kit' && r.status !== 'ignoré');
      if (external.length && !external.some((r) => r.status === 'ok')) {
        log.warn(en
          ? 'No external scanner available: install gitleaks (secrets) or start Docker, then run again. See security/TOOLS.md.'
          : 'Aucun scanner externe disponible : installe gitleaks (secrets) ou démarre Docker, puis relance. Voir security/TOOLS.md.');
      }
      return 0;
    }
    case 'strix': {
      const { inspectStrix, setGuardLang } = await import('./hooks/guard.mjs');
      setGuardLang(messageLang());
      const { readProfile } = await import('./lib/security.mjs');
      const { ROOT } = await import('./lib/util.mjs');
      const fsMod = await import('node:fs');
      const pathMod = await import('node:path');
      const { spawnSync } = await import('node:child_process');
      const raw = process.argv.slice(process.argv.indexOf('strix') + 1);
      const strixArgs = raw[0] === '--' ? raw.slice(1) : raw;
      let profile = null;
      try { profile = readProfile(); } catch { profile = null; }
      const reason = inspectStrix(['strix', ...strixArgs], {
        profile,
        readOnly: Boolean(process.env.KIT_READ_ONLY),
        readFile: (f) => fsMod.readFileSync(pathMod.resolve(process.cwd(), f), 'utf8'),
      });
      if (reason) { log.err(`${t('Refusé :', 'Refused:')} ${reason}`); return 2; }
      const r = spawnSync('strix', strixArgs, { stdio: 'inherit', cwd: process.cwd(), shell: process.platform === 'win32' });
      if (r.error) { log.err(t(`strix introuvable : ${r.error.code}. Voir security/TOOLS.md.`, `strix not found: ${r.error.code}. See security/TOOLS.md.`)); return 1; }
      if (r.status === 0) log.info(t('Code 0 : rien de prouvé dans ce qui a été analysé (pas une garantie). Lance ensuite « node .kit/kit.mjs strix-import ».', 'Code 0: nothing proven in what was analysed (not a guarantee). Then run "node .kit/kit.mjs strix-import".'));
      else if (r.status === 2) log.warn(t('Code 2 : failles validées. Lance « node .kit/kit.mjs strix-import » puis lis strix_runs/<run>/penetration_test_report.md.', 'Code 2: flaws validated. Run "node .kit/kit.mjs strix-import", then read strix_runs/<run>/penetration_test_report.md.'));
      return r.status ?? 1;
    }
    case 'strix-import': {
      const { importStrix } = await import('./lib/gate.mjs');
      const r = importStrix({ run: args.run, partial: Boolean(args.partiel || args.partial) });
      if (!r.ok) { log.err(r.reason); return 1; }
      log.ok(t(`Strix (${r.run}, statut ${r.status}) : ${r.findings} constat(s) → ${r.dest}`, `Strix (${r.run}, status ${r.status}): ${r.findings} finding(s) → ${r.dest}`));
      if (r.status !== 'completed') log.warn(t('Run incomplet : le dire dans le rapport (couverture partielle).', 'Incomplete run: say so in the report (partial coverage).'));
      return 0;
    }
    case 'gate': {
      if (args.scan) runScanners();
      const result = runGate();
      if (args.json) console.log(JSON.stringify({ blocked: result.blockers.length > 0, blockers: result.blockers, warnings: result.warnings, notes: result.notes }, null, 2));
      else printGate(result);
      return result.blockers.length ? 1 : 0;
    }
    case 'status':
      status();
      return 0;
    case 'doctor':
      return doctor() ? 1 : 0;
    default:
      log.err(t(`Commande inconnue : ${cmd}`, `Unknown command: ${cmd}`));
      console.log(help());
      return 1;
  }
}

main().then((code) => { process.exitCode = code; }).catch((e) => {
  log.err(e.message);
  if (process.env.KIT_DEBUG) console.error(e);
  process.exitCode = 1;
});
