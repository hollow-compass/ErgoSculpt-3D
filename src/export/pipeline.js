/**
 * Assembleur d'archive `.3MF` : un `<object>` par pièce physique, centré à l'origine,
 * métadonnées de licence et fichier de recommandations.
 *
 * Le fichier ne range pas les pièces : le slicer les arrange. Chaque objet porte sa
 * pose d'impression (Z = 0) ; le transform reste à l'origine.
 */

export function build3mfArchive(ctx) {
  const {
    slicer, zone, profile, isScrewed, splitKind, perimeters, activeMat, clearText, baseName,
    locale, locales, t, fileSlug, escapeXml, buildObjectXml, licenseMetadata,
    attributionLine, licenseFileName, modelLicenseText, collectUnits, validate, validation,
  } = ctx;

  const isSplitActive = splitKind !== 'none';
  const infillPattern = /cubic/i.test(profile.infill) ? 'cubic' : 'gyroid';
  const validationToken = validation
    ? (validation.status === 'none' ? 'none' : `${validation.status}:${validation.scope || 'partial'}`)
    : 'none';

      const objectsXml = [];
      const buildItemsXml = [];
      const partMeta = [];

      // Every single physical piece is its own independent centered <object> positioned via 3MF <item transform="...">
      const units = collectUnits();
      // Entrée malformée (liste non-tableau, pièce nulle ou sans facette) : refus
      // contrôlé plutôt qu'une archive vide ou un TypeError au milieu de l'XML.
      if (!Array.isArray(units)) return null;
      if (units.some((unit) => !unit || typeof unit !== 'object' || !Array.isArray(unit.triangles) || unit.triangles.length === 0 || !unit.bounds)) return null;
      if (!validate(units)) return null;
      // Pas de rangement : chaque objet reste à l'origine, le slicer l'arrange.
      const placements = units.map((unit) => ({ unit, tx: 0, ty: 0, placedBounds: unit.bounds }));

      placements.forEach(({ unit, tx, ty, placedBounds }, idx) => {
        const objId = idx + 1;
        const objName = `${baseName}${unit.nameSuffix}`;
        objectsXml.push(buildObjectXml(objId, objName, unit.triangles));
        const transformStr = `1 0 0 0 1 0 0 0 1 ${tx.toFixed(4)} ${ty.toFixed(4)} 0`;
        buildItemsXml.push(`    <item objectid="${objId}" transform="${transformStr}" />`);
        partMeta.push({
          id: unit.id,
          name: objName,
          label: unit.label,
          materialRole: unit.materialRole,
          tx: Number(tx.toFixed(3)),
          ty: Number(ty.toFixed(3)),
          localBounds: unit.bounds,
          bounds: placedBounds,
          triangles: unit.triangles.length
        });
      });

      const contentTypesXml = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml" />
  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml" />
  <Default Extension="txt" ContentType="text/plain" />
</Types>`;

      const relsXml = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel" />
</Relationships>`;

      const splitMetaVal = isSplitActive
        ? (splitKind === 'transverse' ? '2_Moities_Transversal_Goupille' : '2_Moities_Longitudinal_Goupilles_Alignement')
        : '1_Piece_Direct';

      const licenseMetaXml = licenseMetadata()
        .map(({ name, value }) => `  <metadata name="${escapeXml(name)}">${escapeXml(value)}</metadata>`)
        .join('\n');

      const modelXml = `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="${locales[locale].intl}" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
  <metadata name="Title">${escapeXml(baseName)}</metadata>
${licenseMetaXml}
  <metadata name="Description">${escapeXml(t(profile.title))} - ${escapeXml(t('Usage bien-etre non medical'))}</metadata>
  <metadata name="SelectedSlicerLabel">${escapeXml(slicer.name)}</metadata>
  <metadata name="AssemblyMode">${isScrewed ? `Embouts_Visses_TPU_Jeu_${clearText}` : 'Monobloc'}</metadata>
  <metadata name="SplitMode">${splitMetaVal}</metadata>
  <metadata name="SeparateObjects">${partMeta.length}</metadata>
  <metadata name="RecommendedMaterial">${escapeXml(activeMat)}</metadata>
  <metadata name="RecommendedInfill">${escapeXml(profile.infill)}</metadata>
  <metadata name="RecommendedPerimeters">${perimeters}</metadata>
  <metadata name="PrintValidation">${escapeXml(validationToken)}</metadata>
  <resources>
${objectsXml.join('\n')}
  </resources>
  <build>
${buildItemsXml.join('\n')}
  </build>
</model>`;

      const recommendationsText = [
        t('ErgoSculpt 3D — recommandations indicatives pour {slicer}', { slicer: t(slicer.name) }),
        t('# Pièce : {title} ({zone})', { title: t(profile.title), zone: t(zone.name) }),
        t('# Objets séparés : {n} (à organiser dans le slicer)', { n: partMeta.length }),
        t('# Assemblage : {mode}', {
          mode: isScrewed
            ? t('Corps rigide (vis mâle) + Appuis souples TPU vissés (jeu {clear})', { clear: clearText })
            : t('Monobloc'),
        }),
        t('# Découpe : {cut}', {
          cut: isSplitActive
            ? t('2 moitiés à coller ({kind})', {
              kind: splitKind === 'transverse'
                ? t('goupille centrale à clé anti-rotation')
                : t('3 goupilles d’alignement Ø 6 mm'),
            })
            : t('1 pièce directe'),
        }),
        t('Parois recommandées : {n}', { n: perimeters }),
        t('Remplissage recommandé : {infill}', { infill: t(profile.infill) }),
        t('Hauteur de couche indicative : 0,20 mm'),
        t('Motif de remplissage indicatif : {pattern}', { pattern: infillPattern }),
        t('Matériau recommandé : {material}', { material: activeMat }),
        validation ? t('Statut d’impression : {status}', { status: t(validation.note) }) : null,
        t('Ces valeurs ne sont pas des réglages de slicer et doivent être confirmées manuellement.'),
        t('Supports : à vérifier dans le slicer selon l’orientation et la machine.'),
        '',
        attributionLine(locale, baseName),
        t('Licence : partage et modification autorisés, y compris commercialement, attribution requise. Voir {file}.', { file: licenseFileName(locale) })
      ].filter((line) => line !== null).join('\n');

      const splitTag = isSplitActive ? `${fileSlug('2 moitiés')}_` : '';
      const biTag = isScrewed ? `${fileSlug('Bi-matière')}_` : '';

      return {
        fileName: `${baseName}_${splitTag}${biTag}${slicer.fileTag}.3mf`,
        modelXml,
        partMeta,
        perimeters,
        profile,
        activeMat,
        splitKind,
        zipEntries: [
          { path: '[Content_Types].xml', content: contentTypesXml },
          { path: '_rels/.rels', content: relsXml },
          { path: '3D/3dmodel.model', content: modelXml },
          { path: 'Metadata/ErgoSculpt-Recommandations.txt', content: recommendationsText },
          { path: `Metadata/${licenseFileName(locale)}`, content: modelLicenseText(locale, { title: baseName }) }
        ]
      };
    }
