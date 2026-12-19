# Exemples — à adapter au projet

## Express + Multer en mémoire, limites et type réel
```js
import multer from 'multer';
import { fileTypeFromBuffer } from 'file-type';
import sharp from 'sharp';
import crypto from 'node:crypto';

const TYPES = new Map([['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp']]);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 10 },             // 5 Mo, un fichier
  fileFilter: (req, file, cb) => cb(null, TYPES.has(file.mimetype)),       // premier tri, non fiable seul
});

app.post('/api/profil/photo', exigerConnexion, limiteEnvois, upload.single('photo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ erreur: 'fichier_absent_ou_type_refuse' });
  const type = await fileTypeFromBuffer(req.file.buffer);                  // contenu réel
  if (!type || !TYPES.has(type.mime)) return res.status(415).json({ erreur: 'type_refuse' });
  const meta = await sharp(req.file.buffer, { limitInputPixels: 40_000_000 }).metadata(); // bombe de pixels
  const image = await sharp(req.file.buffer, { limitInputPixels: 40_000_000 })
    .rotate().resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 }).toBuffer();                                     // ré-encodage : EXIF supprimées
  const cle = `avatars/${req.user.id}/${crypto.randomUUID()}.webp`;        // nom aléatoire
  await stockage.envoyer(cle, image, 'image/webp');                        // compartiment privé
  await db.utilisateurs.majAvatar(req.user.id, cle);
  res.status(201).json({ ok: true, largeur: meta.width });
});

// Erreurs de Multer (taille dépassée…) → 413 propre
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) return res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ erreur: err.code });
  next(err);
});
```

## URL signée pour envoi direct (S3 ou Cloudflare R2, SDK AWS v3)
```js
import { S3Client } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
const s3 = new S3Client({ region: 'auto', endpoint: process.env.S3_ENDPOINT });

app.post('/api/documents/url-envoi', exigerConnexion, async (req, res) => {
  const cle = `documents/${req.user.id}/${crypto.randomUUID()}.pdf`;
  const { url, fields } = await createPresignedPost(s3, {
    Bucket: process.env.S3_BUCKET, Key: cle, Expires: 300,                 // 5 minutes
    Conditions: [['content-length-range', 1, 10 * 1024 * 1024], ['eq', '$Content-Type', 'application/pdf']],
    Fields: { 'Content-Type': 'application/pdf' },
  });
  await db.documents.creer({ cle, proprietaire: req.user.id, statut: 'en_attente' }); // confirmé après vérification
  res.json({ url, fields });
});
```

## Téléchargement contrôlé
```js
app.get('/api/documents/:id', exigerConnexion, async (req, res) => {
  const doc = await db.documents.trouver(req.params.id);
  if (!doc || doc.proprietaire !== req.user.id) return res.status(404).end(); // pas d'indice d'existence
  const url = await signerLecture(doc.cle, { expiresIn: 60, disposition: 'attachment' });
  res.json({ url });
});
```

## Supabase Storage : compartiment privé + règle
```sql
-- Chaque utilisateur ne lit et n'écrit que dans son dossier <uid>/…
create policy "lecture de ses fichiers" on storage.objects for select
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "envoi dans son dossier" on storage.objects for insert
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);
```
Fixer la taille maximale et les types autorisés dans les réglages du compartiment.
