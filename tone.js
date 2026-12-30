// One family of colours for every machine: painted and bare metal greys, as on Take Up and Winder.
// Only the look on the web changes; the Blender files keep their own colours. Hoses, seals and warning parts keep a quiet accent.
import * as THREE from 'three';

const PAINT = ['#9aa3a8', 0.45, 0.42], PAINT_DARK = ['#6b747c', 0.45, 0.42], PANEL = ['#c3c7c9', 0.5, 0.4], STEEL = ['#c6c9ca', 1, 0.32], MOTOR = ['#66707a', 0.4, 0.45];
const TONE = {
  // Micro Super
  MS_Stainless: STEEL, MS_Stainless_Dark: ['#9da2a6', 1, 0.36], MS_Clamp: STEEL, MS_Fastener: ['#a9aaa8', 1, 0.35], MS_Pipe_Grey: PAINT,
  MS_White_Paint: ['#d3d6d6', 0.75, 0.34], MS_Cream_Paint: PAINT, MS_Junction_Box: PANEL, MS_Motor_Grey: MOTOR, MS_Gearbox: PAINT_DARK,
  MS_MC_Nylon: ['#7d93ab', 0, 0.45], MS_Red_Hose: ['#9c6660', 0, 0.45], MS_Flex_Hose: ['#7d6455', 0, 0.4], MS_Silicone: ['#b98b76', 0, 0.55], MS_Sensor_Cap: ['#b0a067', 0.2, 0.5],
  // Extruder, Heat Box and Spinbox
  MAT_JSW_Green: ['#9aa5a2', 0.45, 0.42], MAT_Cover_Clear_Green: ['#aab4b1', 0.45, 0.42], MAT_Dark_Green: ['#68747a', 0.45, 0.42], MAT_Gear_Motor: MOTOR,
  MAT_Guard_Yellow: ['#b9ad82', 0.2, 0.5], MAT_Caution: ['#cdb75f', 0, 0.5], MAT_Shaft_Guard: ['#b0a583', 0.4, 0.5], MAT_Valve_Red: ['#a4514a', 0, 0.5],
  MAT_Bs_Casting: ['#b7a57c', 1, 0.36], MAT_Al_Casting: ['#cfd2d4', 1, 0.36], MAT_Water_Pipe: ['#7f97ab', 0.4, 0.4], MAT_Oil_Pipe: ['#ab9867', 0.5, 0.4],
  MAT_Heat_Box_Casing: PANEL, MAT_Spinbox_Top: ['#b4b7b8', 0.6, 0.4], MAT_Insulation_Jacket: ['#a3a9b0', 0.35, 0.5], MAT_Jacket_Rim: ['#cccfd0', 0.5, 0.42], MAT_Fibre_Insulation: ['#cfcfca', 0, 0.9],
  MAT_Chamber_Liner: STEEL, MAT_Melt_Pipe: ['#b79a7c', 0.8, 0.36], MAT_Plate: PANEL, MAT_Steel: STEEL,
  // Chimney
  MAT_Frame_Green: ['#9aa5a2', 0.45, 0.42], MAT_Insulation_Pad: ['#c4c3bb', 0, 0.9], MAT_Silicone_Red: ['#a4605a', 0, 0.6], MAT_Bearing: ['#b7a57c', 1, 0.36], MAT_Fastener: ['#c8c8c4', 1, 0.35],
  MAT_Stainless_Sheet: STEEL, MAT_Stainless_Film_Side: ['#bfc4ca', 0.9, 0.36], MAT_Cylinder: STEEL, MAT_Perforated_Plate: STEEL,
  // Pack: the layers stay a little apart, so they can still be told from one another
  SUS630_Spinneret: ['#a4b7c2', 0.95, 0.3], Steel_Bridge_Plate: ['#a7a5b3', 0.95, 0.36], Steel_Locking_Plate: ['#98a9a7', 0.95, 0.36], Steel_Dispersion_Plate: ['#bdae8b', 0.95, 0.36], Steel_Spacer: ['#9aac9f', 0.95, 0.36],
  Lens_Ring: ['#bd98ae', 0.9, 0.34], Lock_Pin: ['#c4a077', 0.9, 0.36], Washer: ['#a8a18a', 1, 0.36], Steel_Body: ['#8d949c', 0.9, 0.4], Steel_T_Block: ['#a5abb3', 0.95, 0.36],
};
// near-black paint and steel come up to a readable dark grey; rubber and tubes stay darker
const SOFT = /Rubber|Hose|Tube|Belt|Print|Label|Cable/;

export function toneModel(root) {
  const done = new Set(), c = new THREE.Color();
  root.traverse(o => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m?.color || done.has(m)) continue;
      done.add(m);
      const to = TONE[(m.name || '').replace(/\.\d+$/, '')];
      if (to) { m.color.set(to[0]); m.metalness = to[1]; m.roughness = to[2]; }
      c.copy(m.color).convertLinearToSRGB();
      const l = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
      if (l < 0.5) { // sRGB lift, blue-grey like the rest of the site
        const up = (SOFT.test(m.name) ? 0.08 : 0.32) * (1 - l / 0.5);
        m.color.setRGB(c.r + up * 0.94, c.g + up, c.b + up * 1.07, THREE.SRGBColorSpace);
      }
      // a full metal shows only its reflections and turns black on large flat faces, so it keeps some colour of its own
      if (m.metalness > 0.35) { m.metalness = Math.min(m.metalness, m.roughness < 0.2 ? 0.8 : 0.68); m.envMapIntensity = 1.2; m.roughness = Math.max(m.roughness, 0.26); }
    }
  });
}
