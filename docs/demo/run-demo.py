#!/usr/bin/env python3
"""Rejoue la démo du README dans un projet jetable et enregistre la vraie sortie des commandes.

Usage : python3 docs/demo/run-demo.py [--kit DOSSIER_DU_KIT] [--out transcript.json]
Aucune action réseau, aucun secret réel : la clé de l'exemple est factice.
Le fichier produit est lu par render-gif.py.
"""
import json, os, subprocess, sys, tempfile, argparse

ap = argparse.ArgumentParser()
ap.add_argument('--kit', default=os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
ap.add_argument('--out', default=None)
ap.add_argument('--lang', choices=['en', 'fr'], default='en')
a = ap.parse_args()
a.out = a.out or os.path.join(os.path.dirname(__file__), f'transcript-{a.lang}.json')
kit = os.path.abspath(a.kit)
T = {
  'en': ['Install the kit in your project (one command)', 'An AI agent tries something dangerous… the hook says no',
         '/security-audit found a live Stripe key committed in src/config.js', 'Key revoked and moved to .env, finding fixed: the gate opens',
         'Stripe secret key committed in src/config.js', 'Revoke the key, move it to an environment variable'],
  'fr': ['Installer le kit dans ton projet (une commande)', 'Un agent IA tente une action dangereuse… le hook refuse',
         "/audit-securite a trouvé une clé Stripe réelle dans src/config.js", 'Clé révoquée et déplacée dans .env, constat corrigé : la porte s\'ouvre',
         'Clé secrète Stripe enregistrée dans src/config.js', 'Révoquer la clé, la déplacer dans une variable d\'environnement'],
}[a.lang]
proj = tempfile.mkdtemp(prefix='my-app-')
env = dict(os.environ, FORCE_COLOR='1', NO_COLOR='')
env.pop('NO_COLOR')
steps = []

def run(cmd, shown=None, stdin=None, kind='shell', keep_last=None):
    r = subprocess.run(cmd, shell=True, cwd=proj, env=dict(env, CLAUDE_PROJECT_DIR=proj), input=stdin,
                       capture_output=True, text=True)
    text = (r.stdout + r.stderr).replace(proj, '~/my-app')
    out = text.rstrip('\n').split('\n') if text.strip() else []
    if keep_last: out = out[-keep_last:]
    steps.append({'kind': kind, 'cmd': shown or cmd, 'out': out, 'code': r.returncode})
    return r

def note(text):
    steps.append({'kind': 'note', 'cmd': text, 'out': []})

def agent(command):
    payload = json.dumps({'tool_input': {'command': command}, 'cwd': proj})
    run('node .kit/hooks/guard.mjs', shown=command, stdin=payload, kind='agent')

subprocess.run(['git', 'init', '-q', '.'], cwd=proj, check=True)
os.makedirs(os.path.join(proj, 'src'), exist_ok=True)

note(T[0])
run(f'node {kit}/.kit/kit.mjs init --lang {a.lang}', shown='npx kit-vibe-agentique init' + (' --lang en' if a.lang == 'en' else ''), keep_last=3)

note(T[1])
agent('cat .env')
agent('git push --force origin main')

note(T[2])
findings = {'findings': [{
    'id': 'SEC-001', 'title': T[4], 'severity': 'critical',
    'status': 'confirmed', 'category': 'secret', 'location': 'src/config.js:3',
    'evidence': 'sk_live_****', 'recommendation': T[5],
    'source': 'secrets-auditor'}]}
with open(os.path.join(proj, 'security', 'findings.json'), 'w') as f:
    json.dump(findings, f, indent=2)
run('node .kit/kit.mjs gate', shown='node .kit/kit.mjs gate')
agent('git push origin main')

note(T[3])
findings['findings'][0]['status'] = 'fixed'
with open(os.path.join(proj, 'security', 'findings.json'), 'w') as f:
    json.dump(findings, f, indent=2)
run('node .kit/kit.mjs gate', shown='node .kit/kit.mjs gate')

with open(a.out, 'w') as f:
    json.dump({'project': 'my-app', 'steps': steps}, f, ensure_ascii=False, indent=2)
print(f'{len(steps)} étapes enregistrées dans {a.out}')
