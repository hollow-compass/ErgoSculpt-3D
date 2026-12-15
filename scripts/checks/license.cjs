module.exports = function license(ctx) {
  const { read, exists, pass, fail } = ctx;

// --- 5quater. Licence des modèles ------------------------------------------
// La licence CC BY 4.0 est une promesse faite à l'utilisateur : elle doit être
// présente dans le module, la documentation, les exports et l'interface, en 4 langues.
{
  const licenseFiles = ['src/license/models.js', 'LICENSE', 'LICENSE-MODELS.md'];
  const missingLicense = licenseFiles.filter((p) => !exists(p));
  if (missingLicense.length) {
    fail('Licence des modèles', `fichier(s) absent(s) : ${missingLicense.join(', ')}`);
  } else {
    const models = read('src/license/models.js');
    const licenseDoc = read('LICENSE-MODELS.md');
    const problems = [];
    if (!/CC-BY-4\.0/.test(models)) problems.push('identifiant CC-BY-4.0 absent du module');
    if (!/creativecommons\.org\/licenses\/by\/4\.0\//.test(models)) problems.push('URL Creative Commons absente');
    if (/\bTODO\b|<AUTEUR>/.test(models + licenseDoc)) problems.push('gabarit non résolu');
    for (const locale of ['fr', 'en', 'es', 'de']) {
      if (!licenseDoc.includes(`deed.${locale}`)) problems.push(`section ${locale} absente de LICENSE-MODELS.md`);
    }
    if (!/data-action="openLicenseModal"/.test(read('app/index.html'))) problems.push('aucun déclencheur dans index.html');
    const exportSources = read('src/app.js') + read('src/export/archive-data.js') + read('src/export/pipeline.js') + read('src/export/zip-pipeline.js');
    if (!/licenseFileName\(|licenseFileName,/.test(exportSources)) problems.push('les exports ne joignent pas la licence');
    if (problems.length) fail('Licence des modèles', problems.join(' ; '));
    else pass('Licence des modèles', 'CC BY 4.0 — module, documentation, exports, interface');
  }
}
};
