import showroomPhoto from '../assets/images/binokor_showroom_hero_1798621838221.jpg';
import powerToolsPhoto from '../assets/images/binokor_real_power_drill_pro_1798623051989.jpg';
import electricKitPhoto from '../assets/images/binokor_real_electric_kit_1798623051480.jpg';
import plumbingSetPhoto from '../assets/images/binokor_real_plumbing_faucet_1798623053991.jpg';
import materialsPhoto from '../assets/images/binokor_materials_studio_1798621840916.jpg';
import mastersPhoto from '../assets/images/binokor_masters_banner_1798621840664.jpg';
import deliveryPhoto from '../assets/images/binokor_delivery_dock_1798621838900.jpg';

// Real ultra-realistic studio photographs bundled via ES imports in cream, warm tan & navy palette
export const STUDIO_PHOTOS = {
  showroom: showroomPhoto,
  powerTools: powerToolsPhoto,
  electricKit: electricKitPhoto,
  plumbingSet: plumbingSetPhoto,
  materials: materialsPhoto,
  masters: mastersPhoto,
  delivery: deliveryPhoto,
} as const;

export function getProductStudioPhoto(itemId: number): string {
  // Elektr
  if (itemId <= 4) return STUDIO_PHOTOS.electricKit;
  // Santexnika
  if (itemId >= 5 && itemId <= 8) return STUDIO_PHOTOS.plumbingSet;
  // Samorez & Anker / Cement / Paint / Tile / Gipsokarton / Rotband
  if (
    itemId === 9 ||
    itemId === 10 ||
    itemId === 11 ||
    itemId === 15 ||
    itemId === 19 ||
    itemId === 20 ||
    itemId === 21 ||
    itemId === 22 ||
    itemId === 24
  ) {
    return STUDIO_PHOTOS.materials;
  }
  // Power tools / hammer / tape / gloves / helmet
  return STUDIO_PHOTOS.powerTools;
}
