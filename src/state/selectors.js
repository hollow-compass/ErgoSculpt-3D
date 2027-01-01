/**
 * Sélecteurs dérivés de l'état applicatif (règles de découpe et de matières).
 */
import { ZONES, isKitModel } from '../data/zones.js';
import { state } from './store.js';

export function getTpuDisplayColor(bodyHex) {
  const hex = String(bodyHex || '').toLowerCase();
  // Contraste toujours l'embout souple TPU avec le corps rigide
  if (hex === '#d16042') return '#475569'; // Corps terracotta -> TPU anthracite doux
  return '#e07a5f'; // Corps graphite / cobalt / anthracite -> TPU terracotta doux
}

export function getEffectiveSplitKind(zoneId = state.zoneId, mode = state.mode, assemblyMode = state.assemblyMode) {
  if (zoneId === 'neck' && mode === 'self') return 'none';
  // Kits multi-pièces (cadre + tambour libre + axe) : aucune découpe en 2 moitiés,
  // ni en longueur ni en travers. Un cylindre monté sur axe n'a rien à coller.
  if (isKitModel(zoneId, mode)) return 'none';
  if (zoneId === 'lumbar' && mode === 'self') return assemblyMode === 'monobloc' ? 'transverse' : 'none';
  if (zoneId === 'foot' && mode === 'self') return assemblyMode === 'monobloc' ? 'transverse' : 'none';
  if (zoneId === 'shoulders' && mode === 'partner') return 'transverse';
  if (zoneId === 'legs') return 'longitudinal';
  return 'longitudinal';
}

export function getLongitudinalDowelCount(zoneId = state.zoneId, mode = state.mode) {
  if (zoneId === 'shoulders' && mode === 'self') return 4;
  return 3;
}

export function getGeneratedPieceMaterials() {
  const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
  // Même repli que les sanitizers : tout mode inconnu vaut « self » (jamais de profil
  // indéfini qui ferait planter la lecture des matières).
  const mode = state.mode === 'partner' ? 'partner' : 'self';
  const profile = zone[mode] || zone.self;

  // Jambes / auto-massage : le tambour est le seul élément souple.
  if (state.zoneId === 'legs' && mode === 'self') {
    return state.legsContact === 'rigid' ? ['PETG'] : ['PETG', 'TPU 95A'];
  }
  // Lombaire / par un proche : même choix de contact sur le tambour du kit.
  if (state.zoneId === 'lumbar' && mode === 'partner') {
    return state.lumbarContact === 'rigid' ? ['PETG'] : ['PETG', 'TPU 95A'];
  }

  if (state.assemblyMode === 'screw') {
    const rigidMat = profile.materials.find((m) => m !== 'TPU 95A') || 'PETG';
    return [rigidMat, 'TPU 95A'];
  }

  const mats = [...profile.materials];
  // Si l'utilisateur demande un contact très doux (<= 30%) sur une pièce rigide monobloc,
  // la recommandation suggère un embout souple TPU 95A
  if (mats.length === 1 && mats[0] !== 'TPU 95A' && state.intensity <= 30) {
    mats.push('TPU 95A');
  }
  return mats;
}
