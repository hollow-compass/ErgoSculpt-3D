/**
 * Cotes physiques des goupilles d'alignement et de la clé anti-rotation.
 * Toutes les valeurs sont en millimètres réels (échelle 100 %).
 */

// --- Goupilles d'alignement (Ø 6 mm) ------------------------------------------
// Les logements sont des cylindres percés dans le plan de joint des deux moitiés ;
// la goupille libre qui les traverse verrouille l'assemblage (aucun sens de montage).
export const DOWEL_DIAMETER_MM = 6;
// Profondeur du logement dans CHAQUE moitié (à l'échelle 100 % ; tout le modèle
// suit le réglage « gabarit »). Valeur entière, facile à vérifier au pied à coulisse.
export const DOWEL_BORE_DEPTH_MM = 5;
// Jeu axial retiré à la goupille (réparti sur ses 2 extrémités, 0,5 mm par moitié).
// Une goupille de longueur EXACTEMENT égale à 2 × la profondeur bute au fond des 2
// logements avant que les faces de collage se touchent : il reste alors un jour
// visible entre les moitiés (constaté à l'impression). La goupille fait donc
// 2 × profondeur − 1 mm (9 mm pour un logement de 5 mm).
export const DOWEL_END_CLEARANCE_MM = 1;
export const DOWEL_CLEARANCE_MM = 0.12;
// Nombre de subdivisions du BORD du logement : les anneaux de la section sont
// replacés sur des angles réguliers du cercle, ce qui rend le trou visuellement
// rond (sinon les points se tassent aux extrémités et le bord se lit comme un
// polygone à une trentaine de facettes).
export const SOCKET_RIM_STEPS = 40;

// --- Clé anti-rotation des goupilles transversales ---------------------------
// La goupille centrale des outils en coupe transversale porte un PLAT (section en D)
// et le logement la reçoit (boss plat dans la cavité) : les 2 moitiés ne peuvent
// plus être collées de travers, le vrillage est impossible.
// Le plat est une paroi verticale (paroi verticale = 0 support) et le cône de fond
// du logement est raccourci pour que le plan du boss reste à moins de 45° de
// l'horizontale (imprimable sans support, même logement ouvert vers le bas).
export const TRANSVERSE_KEY_FLAT_FRAC = 0.22; // profondeur du plat, en fraction du rayon du logement
// Azimut du plat de la clé dans le repère local de chaque moitié (rad).
// Les 2 moitiés des rouleaux transversaux sont pivotées de ∓90° autour de Z : le plat
// doit être à l'opposé sur la moitié gauche pour que les 2 boss plats restent
// coaxiaux et alignés du même côté une fois les moitiés assemblées.
export const KEY_AZIMUTH_HALF_A = 0;
export const KEY_AZIMUTH_HALF_B = Math.PI;
