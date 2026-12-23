#!/usr/bin/env node
// kit — CLI de kit-vibe-agentique (Agent Command Center). Aucune dépendance : Node.js >= 18.
import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { log, c, parseArgs, readJson, ROOT } from './lib/util.mjs';
import { build } from './lib/build.mjs';
import { validate } from './lib/validate.mjs';
import { init } from './lib/init.mjs';
import { setLevel, readProfile, LEVELS } from './lib/security.mjs';
import { runGate, printGate, runScanners } from './lib/gate.mjs';
import { status, doctor } from './lib/status.mjs';
import { scaffold } from './lib/scaffold.mjs';
import path from 'node:path';

const VERSION = readJson(path.join(ROOT, 'package.json'), { version: '4.0.0' }).version;

const HELP = `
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
`;

async function ask(question) {
  const rl = readline.createInterface({ input: stdin, output: stdout });
  try { return (await rl.question(question)).trim(); } finally { rl.close(); }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const [cmd, ...rest] = args._;
  switch (cmd) {
    case undefined:
    case 'help':
      console.log(HELP);
      return 0;
    case 'version':
      console.log(VERSION);
      return 0;
    case 'new': {
      const [type, nom] = rest;
      try {
        const crees = scaffold(type, nom, { categorie: args.categorie, acces: args.acces, en: args.en });
        for (const f of crees) log.ok(`créé : ${f}`);
        log.info('Remplace chaque « À COMPLÉTER » / « TO COMPLETE », ajoute au moins un cas dans .kit/evals/declenchement.json (et sa traduction) pour une skill, puis : npm run check');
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
      if (errors.length) { log.err(`${errors.length} erreur(s).`); return 1; }
      log.ok(`Kit valide : ${stats.agents} agents, ${stats.skills} skills, ${stats.commands} commandes (${warnings.length} avertissement(s)).`);
      return 0;
    }
    case 'init': {
      // Sans dossier : le dossier courant (cas de « npx kit-vibe-agentique init » lancé dans le projet).
      const target = rest[0] || process.cwd();
      if (!rest[0] && path.resolve(target) === ROOT) { log.err('Indique le dossier du projet : node .kit/kit.mjs init ../mon-projet'); return 1; }
      const level = args.level ? String(args.level).toUpperCase() : undefined;
      if (level && !LEVELS[level]) { log.err('Niveau attendu : L1, L2 ou L3'); return 1; }
      const lang = args.lang ? String(args.lang).toLowerCase() : undefined;
      if (lang && !['fr', 'en'].includes(lang)) { log.err('Langue attendue : fr ou en'); return 1; }
      const done = init(target, { force: !!args.force, update: !!args.update, level, lang, workflow: !args['no-workflow'] });
      log.info(done.lang === 'en'
        ? 'Next step: open the project in your AI tool and run the /start command.'
        : 'Étape suivante : ouvre le projet dans ton outil IA et lance la commande /demarrer.');
      return 0;
    }
    case 'security': {
      let level = rest[0] ? String(rest[0]).toUpperCase() : null;
      if (!level && stdin.isTTY && !args.show) {
        console.log(Object.entries(LEVELS).map(([k, v], i) => `  ${i + 1} - ${k} ${v.label} : ${v.usage}`).join('\n'));
        const a = await ask('Ton choix [1/2/3, Entrée = garder le niveau actuel] : ');
        level = { 1: 'L1', 2: 'L2', 3: 'L3' }[a] || null;
      }
      if (level) {
        if (!LEVELS[level]) { log.err('Niveau attendu : L1, L2 ou L3'); return 1; }
        const p = setLevel(level);
        log.ok(`Profil actif : ${p.profile} — ${p.label}. Autorisation de tests actifs conservée : ${p.authorization.active_testing ? 'oui' : 'non'}.`);
      } else {
        const p = readProfile();
        log.info(`Profil actif : ${c.bold(p.profile)} — ${p.label}`);
        console.log(JSON.stringify(p.release_gates, null, 2));
      }
      return 0;
    }
    case 'ux': {
      const { ecrireRapportUx } = await import('./lib/ux-scan.mjs');
      const { getLang } = await import('./lib/build.mjs');
      const en = getLang() === 'en';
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
      const { getLang } = await import('./lib/build.mjs');
      const en = getLang() === 'en';
      const res = runScanners({ only, docker });
      for (const r of res) {
        if (r.status === 'ok') {
          const via = r.via === 'docker' ? (en ? ' (via Docker)' : ' (via Docker)')
            : r.via === 'kit' ? (en ? ` (built into the kit, ${r.count} lead(s))` : ` (intégré au kit, ${r.count} indice(s))`) : '';
          log.ok(en ? `${r.name}: report written${via}` : `${r.name} : rapport écrit${via}`);
        } else if (r.status === 'ignoré') log.info(en ? `${r.name}: skipped (not a Git repository)` : `${r.name} : ignoré (pas un dépôt Git)`);
        else if (r.status === 'absent') log.info(en ? `${r.name}: not installed, and Docker unavailable` : `${r.name} : non installé, et Docker indisponible`);
        else log.err(en ? `${r.name}: failed (code ${r.code}) ${r.stderr}` : `${r.name} : échec (code ${r.code}) ${r.stderr}`);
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
      const { inspectStrix } = await import('./hooks/guard.mjs');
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
      if (reason) { log.err(`Refusé : ${reason}`); return 2; }
      const r = spawnSync('strix', strixArgs, { stdio: 'inherit', cwd: process.cwd(), shell: process.platform === 'win32' });
      if (r.error) { log.err(`strix introuvable : ${r.error.code}. Voir security/TOOLS.md.`); return 1; }
      if (r.status === 0) log.info('Code 0 : rien de prouvé dans ce qui a été analysé (pas une garantie). Lance ensuite « node .kit/kit.mjs strix-import ».');
      else if (r.status === 2) log.warn('Code 2 : failles validées. Lance « node .kit/kit.mjs strix-import » puis lis strix_runs/<run>/penetration_test_report.md.');
      return r.status ?? 1;
    }
    case 'strix-import': {
      const { importStrix } = await import('./lib/gate.mjs');
      const r = importStrix({ run: args.run, partial: Boolean(args.partiel) });
      if (!r.ok) { log.err(r.reason); return 1; }
      log.ok(`Strix (${r.run}, statut ${r.status}) : ${r.findings} constat(s) → ${r.dest}`);
      if (r.status !== 'completed') log.warn('Run incomplet : le dire dans le rapport (couverture partielle).');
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
      log.err(`Commande inconnue : ${cmd}`);
      console.log(HELP);
      return 1;
  }
}

main().then((code) => { process.exitCode = code; }).catch((e) => {
  log.err(e.message);
  if (process.env.KIT_DEBUG) console.error(e);
  process.exitCode = 1;
});
