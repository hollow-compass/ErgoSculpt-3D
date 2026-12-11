/**
 * Assembleur d'archive `.ZIP` des `.STL` séparés : un fichier par pièce, plus le fichier
 * de licence et le `LISEZMOI` de réglages.
 *
 * Module pur : zone, profil, unités déjà collectées et validées, fonctions de libellé et
 * de licence arrivent par `ctx`.
 */

    export function buildSeparatedZipArchive(ctx) {
  const {
    zone, profile, isScrewed, zoneSlug, materials, locale, t, fileSlug,
    attributionLine, licenseFileName, modelLicenseText, buildStlExport,
    fmtNum, threadClearance, collectUnits, validate, splitKind: splitKindCtx,
    validation, purchases = [], usageInstructions
  } = ctx;
  const splitKind = splitKindCtx || 'none';
      const isSplitActive = splitKind !== 'none';
      const perimeters = profile.perimeters || 4;
      const baseName = `ErgoSculpt_3D_${zoneSlug}`;
      const units = collectUnits();
      if (!validate(units)) return null;
      const zipEntries = [];

      units.forEach((unit, idx) => {
        const prefix = String(idx + 1).padStart(2, '0');
        const solidName = `${baseName}${unit.nameSuffix}`;
        const stlPath = `${prefix}_${solidName}.stl`;
        zipEntries.push({
          path: stlPath,
          content: buildStlExport(solidName, unit.triangles)
        });
      });

      const readmeLines = [
        t('ErgoSculpt 3D — Fichiers .STL séparés ({n} objets indépendants)', { n: units.length }),
        t('Pièce : {title} ({zone})', { title: t(profile.title), zone: t(zone.name) }),
        t('Chaque fichier .STL est orienté selon la pose suggérée (Z = 0 mm). Vérifiez la position, les supports et le maillage dans votre slicer avant impression.'),
        ``,
        t('Réglages d’impression recommandés :'),
        t('- Corps rigide ({material}) : {p} parois minimum, remplissage {infill}, couches {layers}', {
          material: materials[0],
          p: perimeters,
          infill: t(profile.infill),
          layers: isScrewed || isSplitActive ? t('0,16–0,20 mm') : t('0,20 mm'),
        }),
        isScrewed ? t('- Appuis souples (TPU 95A/85A) : 3 parois, remplissage 15-20 % Gyroïde, couches 0,16-0,20 mm (jeu de filetage {clear} mm)', { clear: fmtNum(threadClearance, 2) }) : null,
        // Kit à tambour souple : le TPU n'est pas vissé mais enfilé sur l'axe, avec
        // son propre jeu d'alésage — la ligne « appuis vissés » ne conviendrait pas.
        (!isScrewed && materials.includes('TPU 95A'))
          ? t('- Tambour souple (TPU 95A) : {p} parois, remplissage {infill}, couches {layers} (jeu d’alésage 0,25 mm)', {
            p: perimeters,
            infill: t(profile.infill),
            layers: t('0,20 mm'),
          })
          : null,
        isSplitActive
          ? t('- Assemblage par collage : ponçage très léger des faces planes puis cyanoacrylate gel ou époxy 2K avec la {kind}.', {
            kind: splitKind === 'transverse'
              ? t('goupille centrale à clé anti-rotation (le plat de la goupille doit être engagé dans le boss plat du logement, dans le bon sens)')
              : t('goupille d’alignement Ø 6 mm (glisser les 3 goupilles dans les logements avant de coller)'),
          })
          : null,
        ``,
        // Fiche d'usage : ce qui a été essayé, ce qu'il reste à acheter, et le mode
        // d'emploi déjà affiché dans l'application. Aucune consigne médicale.
        t('Fiche d’usage'),
        validation ? t('Statut d’impression : {status}', { status: t(validation.note) }) : null,
        purchases.length ? t('À prévoir en plus (non imprimé) : {items}.', { items: purchases.join(', ') }) : null,
        t('Mode d’emploi :'),
        t(usageInstructions || profile.instructions),
        `${t('Écoutez votre corps :')} ${t('arrêtez immédiatement en cas de vertige, de nausée ou de douleur, et relevez-vous doucement.')}`,
        ``,
        t('Liste des fichiers inclus :'),
        ...units.map((u, idx) => `${String(idx + 1).padStart(2, '0')}_${baseName}${u.nameSuffix}.stl — ${u.label} (${u.materialRole === 'tpu' ? 'TPU 95A' : materials[0]})`)
      ].filter((line) => line !== null);

      const licenseName = licenseFileName(locale);
      readmeLines.push(
        '',
        attributionLine(locale, baseName),
        t('Licence : partage et modification autorisés, y compris commercialement, attribution requise. Voir {file}.', { file: licenseName })
      );

      const readmeContent = readmeLines.join('\n');

      zipEntries.push({ path: `${fileSlug(t('LISEZMOI Réglages impression'))}.txt`, content: readmeContent });
      zipEntries.push({ path: licenseName, content: modelLicenseText(locale, { title: baseName }) });

      const splitTag = isSplitActive ? `_${fileSlug('2 moitiés')}` : '';
      const biTag = isScrewed ? `_${fileSlug('Bi-matière')}` : '';
      return {
        fileName: `${baseName}${splitTag}${biTag}_${fileSlug('STL séparés')}.zip`,
        unitCount: units.length,
        zipEntries
      };
    }
