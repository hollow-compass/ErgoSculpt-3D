/** Zones plus exposées : un appui rigide y est mal toléré (vertiges, nausées). */
export const isScrewOnlyModel = (zoneId, mode) => zoneId === 'neck' && mode === 'self';

/**
 * Modèles livrés en **kit multi-pièces** (tambour libre + axe + cadre), assemblés
 * sans collage : ni découpe 2 moitiés, ni mode vissé, ni légende bi-matière.
 * Source unique : `getEffectiveSplitKind()`, l'interface d'assemblage et la
 * normalisation des exports lisent tous cette fonction.
 */
export const isKitModel = (zoneId, mode) =>
  (zoneId === 'legs' && mode === 'self') || (zoneId === 'lumbar' && mode === 'partner');

/**
 * Statut de validation physique, **source unique** de la pastille de l'interface, de la
 * fiche incluse dans les exports et des métadonnées `.3MF`.
 *
 * - `partial` : une partie seulement des options a été imprimée et essayée ;
 * - `none` : aucune trace d'essai connue — à ne jamais présenter comme validé.
 *
 * La note est une clé de dictionnaire (`t(note)`) : elle doit exister dans en/es/de.
 */
export const PRINT_VALIDATION = {
  'legs/self': {
    status: 'partial',
    scope: 'monobloc',
    note: 'Testé à l’impression en monobloc rigide ; TPU, roulements 6901 et mode « par un proche » restent à valider.',
  },
  'lumbar/partner': {
    status: 'partial',
    scope: 'kit',
    note: 'Kit 4 pièces imprimé en matériau rigide à l’échelle 100 % ; l’option TPU et le confort en binôme restent à valider.',
  },
};

export const NO_PRINT_VALIDATION_NOTE = 'Impression non testée : à valider.';

export function getPrintValidation(zoneId, mode) {
  return PRINT_VALIDATION[`${zoneId}/${mode}`] || {
    status: 'none',
    scope: null,
    note: NO_PRINT_VALIDATION_NOTE,
  };
}

/** Zone profiles used by the UI, model generator and export recommendations. */
export const ZONES = [
      {
        id: 'neck',
        name: 'Nuque & Cervicales',
        icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4a4 4 0 100 8 4 4 0 000-8zm-3 9h6l1 7H8l1-7z"/>`,
        self: {
          title: 'Berceau Sous-Occipital Autonome',
          subtitle: 'Semelle 100 % plate au sol • Piliers collerettes & gorge vertébrale',
          instructions: 'Allongez-vous sur le dos, genoux légèrement fléchis, sur un tapis ou une serviette non glissante. Placez la semelle plate sous la base du crâne, jamais sur les vertèbres ; les deux piliers encadrent la nuque. Laissez le poids de la tête reposer 1 à 2 minutes en respirant lentement, sans forcer ni rouler. Arrêtez immédiatement en cas de vertige, de nausée ou de douleur, et relevez-vous doucement.',
          instructionsWithPads: 'Allongez-vous sur le dos, genoux légèrement fléchis. Posez le berceau sur un sol dur et lisse : les quatre patins adhésifs maintiennent la semelle sans tapis. Engagez la base du crâne entre les deux piliers, jamais sur les vertèbres. Laissez le poids de la tête reposer 1 à 2 minutes, sans forcer ni rouler. Arrêtez immédiatement en cas de vertige, de nausée ou de douleur, et relevez-vous doucement.',
          materials: ['PLA+', 'TPU 95A'],
          infill: '30% Gyroïde',
          perimeters: 4,
          supports: 'Aucun support requis (semelle plate à Z = 0 mm)',
          baseWeight: 76,
          baseMinutes: 145
        },
        partner: {
          title: 'Fourche Occipitale Ergonomique',
          subtitle: 'Manche à 3 empreintes digitales • Nervure dorsale & dos plat',
          instructions: 'La personne est allongée sur le dos. Placez les deux embouts de part et d’autre de la nuque (hors colonne) et effectuez des mouvements lents et très doux.',
          materials: ['PETG'],
          infill: '35% Gyroïde',
          perimeters: 4,
          supports: 'Aucun support requis (orientée à plat sur dos plat)',
          baseWeight: 52,
          baseMinutes: 100
        }
      },
      {
        id: 'shoulders',
        name: 'Trapèzes & Épaules',
        icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 17c2-5 5-7 8-7s6 2 8 7M12 10V6"/>`,
        self: {
          title: 'Canne de Levier Scapulaire (J-Hook)',
          subtitle: 'Manche cylindrique Ø 29 mm • Galet de préhension & crochet 180°',
          instructions: 'Passez le crochet par-dessus votre épaule, posez l’embout arrondi sur le muscle trapèze (jamais sur l’os de l’omoplate) et tirez doucement la poignée vers le bas.',
          materials: ['PETG'],
          infill: '45% Cubic',
          perimeters: 5,
          supports: 'Aucun support requis (orientée à plat sur flanc plat)',
          baseWeight: 105,
          baseMinutes: 195
        },
        partner: {
          title: 'Dôme « Thumb-Saver » Tripode',
          subtitle: 'Calotte palmaire tri-lobe • Cône 40° sans support',
          instructions: 'Placez la large calotte supérieure au creux de votre paume, doigts calés dans les 3 empreintes, et exercez des pressions circulaires progressives sur le muscle.',
          materials: ['PLA+', 'TPU 95A'],
          infill: '40% Gyroïde',
          perimeters: 4,
          supports: 'Aucun support requis (inversé à plat sur sa calotte)',
          baseWeight: 64,
          baseMinutes: 115
        }
      },
      {
        id: 'lumbar',
        name: 'Bas du dos / Lombaires',
        icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 4v16m6-16v16M7 9h10M7 15h10"/>`,
        self: {
          title: 'Double Rouleau « Peanut » Déchargé',
          subtitle: 'Cylindrique roulant • Cannelures & embouts plats 45°',
          instructions: 'Placez l’outil entre le bas de votre dos et un mur, colonne bien centrée dans la gorge de dégagement, puis fléchissez légèrement les jambes en douceur.',
          materials: ['TPU 95A'],
          infill: '35% Gyroïde',
          perimeters: 4,
          supports: 'Aucun support requis (orienté debout sur face plate 45°)',
          baseWeight: 98,
          baseMinutes: 185
        },
        partner: {
          title: 'Rouleau Peanut à Cadre Bi-Poignée',
          subtitle: 'Tambour libre Ø 72,7 • Gorge rachidienne Ø 28,1 • 4 pièces, 0 support',
          instructions: 'La personne est allongée sur le ventre. Posez le tambour en travers du bas du dos : la gorge au-dessus de la colonne, les deux lobes sur les muscles. Tenez les deux poignées et faites rouler lentement de bas en haut, sans appuyer sur les os. 1 à 2 minutes, pression légère ; arrêtez en cas de douleur ou de fourmillement.',
          materials: ['PETG', 'TPU 95A'],
          infill: '35% Gyroïde',
          perimeters: 4,
          supports: 'Kit 4 pièces : cadre à plat, tambour debout, axe debout, capuchon à plat — aucun support',
          kitSplitDesc: 'cadre bi-poignée + tambour Peanut libre + axe + capuchon. Chaque pièce se pose debout ou à plat, sans support ni collage.',
          baseWeight: 240,
          baseMinutes: 370
        }
      },
      {
        id: 'foot',
        name: 'Voûte plantaire',
        icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16c0-4 2-9 5-9s4 4 4 8c0 2-1.5 3-4.5 3S7 18 7 16z"/>`,
        self: {
          title: 'Rouleau Plantaire Concave Stabilisé',
          subtitle: 'Voûte cannelée • Collerettes striées anti-glisse plates 45°',
          instructions: 'En position assise, posez le rouleau au sol, placez l’arche du pied au centre et faites rouler doucement d’avant en arrière pendant 2 minutes.',
          materials: ['PLA+', 'TPU 95A'],
          infill: '30% Gyroïde',
          perimeters: 4,
          supports: 'Aucun support requis (orienté debout sur collerette plate)',
          baseWeight: 82,
          baseMinutes: 155
        },
        partner: {
          title: 'Stylet Bien-être Plantaire Double Embout',
          subtitle: 'Bagues de prise • Méplat longitudinal anti-roulement',
          instructions: 'Maintenez le pied d’une main et utilisez l’embout large pour masser le talon, puis l’embout arrondi par pressions douces sous la voûte plantaire.',
          materials: ['PLA+'],
          infill: '35% Gyroïde',
          perimeters: 4,
          supports: 'Aucun support requis (orienté à plat sur son méplat)',
          baseWeight: 46,
          baseMinutes: 88
        }
      },
      {
        id: 'legs',
        name: 'Jambes (cuisses & mollets)',
        icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 3h8l-1 7 3 11h-4l-2-7-2 7H6l3-11-1-7z"/>`,
        self: {
          title: 'Rouleau de Jambe à Poignée Pistolet',
          subtitle: 'Une main • Tambour libre Monobloc ou TPU',
          instructions: 'Tenez la poignée, posez le tambour sur la cuisse ou le mollet et faites-le rouler lentement. L\'autre main stabilise la jambe. Évitez les genoux et les os ; pression légère et progressive.',
          // Variante affichée selon le contact choisi : une seule source pour le titre,
          // le mode d'emploi, la fiche d'export et les traductions.
          subtitleRigid: 'Une main • Tambour monobloc libre Ø 44–70 mm • Axe Ø 12 mm',
          subtitleTpu: 'Une main • Tambour TPU libre Ø 44–70 mm • Axe Ø 12 mm',
          instructionsRigid: "Tenez la poignée, posez le tambour monobloc sur la cuisse ou le mollet et faites-le rouler lentement. Le contact est plus ferme : commencez par le cran « Large & Doux », lubrifiez sec l'axe si le tambour tourne mal. Évitez les genoux et les os.",
          instructionsTpu: "Tenez la poignée, posez le tambour TPU sur la cuisse ou le mollet et faites-le rouler lentement. L'autre main stabilise la jambe. Évitez les genoux et les os ; pression légère et progressive.",
          materials: ['PETG', 'TPU 95A'],
          infill: '35% Gyroïde',
          perimeters: 4,
          supports: 'Kit multi-pièces : cadre à plat (poignée debout), tambour/axe/capuchon debout, sans support',
          kitSplitDesc: 'tambour TPU libre + poignées/axe + manchon. Chaque pièce se pose debout ou à plat, sans support ni collage.',
          baseWeight: 205,
          baseMinutes: 310
        },
        partner: {
          title: 'Outil à Manche et Tête Double Arrondie',
          subtitle: 'Prise centrale sculptée • Deux embouts arrondis',
          instructions: 'Tenez la prise centrale et déplacez lentement les deux embouts arrondis sur les muscles des cuisses ou des mollets. Évitez les genoux et adaptez la pression au confort de la personne.',
          materials: ['PETG', 'TPU 95A'],
          infill: '35% Gyroïde',
          perimeters: 4,
          supports: 'Pose à plat suggérée; supports à vérifier dans le slicer',
          baseWeight: 88,
          baseMinutes: 165
        }
      }
    ];
