/**
 * Full Sollumz shader definitions for GTA V / FiveM props.
 * Based on the Sollumz shader_materials.py and szio ShaderManager.
 *
 * Each shader defines:
 * - filename (the .sps name)
 * - renderBucket (0 = opaque, 1 = alpha, 2 = decal, etc.)
 * - textureParams: the named texture sampler slots
 * - vectorParams: named float4 vector parameters with defaults
 */

export interface TextureParamDef {
  name: string
  label: string
  description: string
  required: boolean
}

export interface VectorParamDef {
  name: string
  label: string
  default: [number, number, number, number]
}

export interface ShaderDef {
  filename: string
  displayName: string
  category: string
  renderBucket: number
  textureParams: TextureParamDef[]
  vectorParams: VectorParamDef[]
}

// Common texture param definitions reused across shaders
const DIFFUSE: TextureParamDef = {
  name: "DiffuseSampler",
  label: "Diffuse",
  description: "Base color / albedo texture",
  required: true,
}
const BUMP: TextureParamDef = {
  name: "BumpSampler",
  label: "Normal Map",
  description: "Tangent-space normal map",
  required: false,
}
const SPEC: TextureParamDef = {
  name: "SpecSampler",
  label: "Specular",
  description: "Specular intensity/color map",
  required: false,
}
const DETAIL: TextureParamDef = {
  name: "DetailSampler",
  label: "Detail",
  description: "Detail overlay texture (tiled)",
  required: false,
}
const TINT: TextureParamDef = {
  name: "TintPaletteSampler",
  label: "Tint Palette",
  description: "Color tint palette lookup",
  required: false,
}
const DIST_MAP: TextureParamDef = {
  name: "distanceMapSampler",
  label: "Distance Map",
  description: "Distance-based detail fading",
  required: false,
}

// Common vector params
const MAT_DIFFUSE_COLOR: VectorParamDef = {
  name: "matDiffuseColor",
  label: "Diffuse Color",
  default: [1, 1, 1, 0],
}
const BUMPINESS: VectorParamDef = {
  name: "bumpiness",
  label: "Bumpiness",
  default: [1, 0, 0, 0],
}
const SPEC_INTENSITY: VectorParamDef = {
  name: "specularIntensityMult",
  label: "Specular Intensity",
  default: [0.125, 0, 0, 0],
}
const SPEC_FALLOFF: VectorParamDef = {
  name: "specularFalloffMult",
  label: "Specular Falloff",
  default: [100, 0, 0, 0],
}
const SPEC_FRESNEL: VectorParamDef = {
  name: "specularFresnel",
  label: "Specular Fresnel",
  default: [0.97, 0, 0, 0],
}
const EMISSIVE_MULT: VectorParamDef = {
  name: "emissiveMultiplier",
  label: "Emissive Multiplier",
  default: [1, 0, 0, 0],
}
const DETAIL_SETTINGS: VectorParamDef = {
  name: "detailSettings",
  label: "Detail Settings",
  default: [0, 0, 24, 24],
}

// Tier 1: Fully defined shaders with all parameters
const TIER1_SHADERS: ShaderDef[] = [
  {
    filename: "default.sps",
    displayName: "Default",
    category: "Standard",
    renderBucket: 0,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR],
  },
  {
    filename: "normal.sps",
    displayName: "Normal",
    category: "Normal Map",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS],
  },
  {
    filename: "normal_spec.sps",
    displayName: "Normal + Specular",
    category: "Normal Map",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, SPEC],
    vectorParams: [
      MAT_DIFFUSE_COLOR,
      BUMPINESS,
      SPEC_INTENSITY,
      SPEC_FALLOFF,
      SPEC_FRESNEL,
    ],
  },
  {
    filename: "spec.sps",
    displayName: "Specular",
    category: "Specular",
    renderBucket: 0,
    textureParams: [DIFFUSE, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "default_detail.sps",
    displayName: "Default + Detail",
    category: "Detail",
    renderBucket: 0,
    textureParams: [DIFFUSE, DETAIL],
    vectorParams: [MAT_DIFFUSE_COLOR, DETAIL_SETTINGS],
  },
  {
    filename: "normal_detail.sps",
    displayName: "Normal + Detail",
    category: "Detail",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, DETAIL],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, DETAIL_SETTINGS],
  },
  {
    filename: "normal_spec_detail.sps",
    displayName: "Normal + Spec + Detail",
    category: "Detail",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, SPEC, DETAIL],
    vectorParams: [
      MAT_DIFFUSE_COLOR,
      BUMPINESS,
      SPEC_INTENSITY,
      SPEC_FALLOFF,
      SPEC_FRESNEL,
      DETAIL_SETTINGS,
    ],
  },
  {
    filename: "emissive.sps",
    displayName: "Emissive",
    category: "Emissive",
    renderBucket: 0,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR, EMISSIVE_MULT],
  },
  {
    filename: "emissivenight.sps",
    displayName: "Emissive Night",
    category: "Emissive",
    renderBucket: 0,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR, EMISSIVE_MULT],
  },
  {
    filename: "emissive_alpha.sps",
    displayName: "Emissive + Alpha",
    category: "Emissive",
    renderBucket: 1,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR, EMISSIVE_MULT],
  },
  {
    filename: "emissivestrong.sps",
    displayName: "Emissive Strong",
    category: "Emissive",
    renderBucket: 0,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR, EMISSIVE_MULT],
  },
  {
    filename: "emissivestrong_alpha.sps",
    displayName: "Emissive Strong + Alpha",
    category: "Emissive",
    renderBucket: 1,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR, EMISSIVE_MULT],
  },
  {
    filename: "cutout_fence.sps",
    displayName: "Cutout Fence",
    category: "Cutout",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS],
  },
  {
    filename: "cutout_fence_normal.sps",
    displayName: "Cutout Fence + Normal",
    category: "Cutout",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS],
  },
  {
    filename: "cutout_hard.sps",
    displayName: "Cutout Hard",
    category: "Cutout",
    renderBucket: 0,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR],
  },
  {
    filename: "normal_spec_alpha.sps",
    displayName: "Normal + Spec + Alpha",
    category: "Alpha",
    renderBucket: 1,
    textureParams: [DIFFUSE, BUMP, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "normal_alpha.sps",
    displayName: "Normal + Alpha",
    category: "Alpha",
    renderBucket: 1,
    textureParams: [DIFFUSE, BUMP],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS],
  },
  {
    filename: "default_alpha.sps",
    displayName: "Default + Alpha",
    category: "Alpha",
    renderBucket: 1,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR],
  },
  {
    filename: "spec_alpha.sps",
    displayName: "Specular + Alpha",
    category: "Alpha",
    renderBucket: 1,
    textureParams: [DIFFUSE, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "glass.sps",
    displayName: "Glass",
    category: "Glass",
    renderBucket: 1,
    textureParams: [DIFFUSE, BUMP, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "glass_spec.sps",
    displayName: "Glass + Specular",
    category: "Glass",
    renderBucket: 1,
    textureParams: [DIFFUSE, BUMP, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "glass_normal_spec_reflect.sps",
    displayName: "Glass Normal Spec Reflect",
    category: "Glass",
    renderBucket: 1,
    textureParams: [DIFFUSE, BUMP, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "glass_emissive.sps",
    displayName: "Glass + Emissive",
    category: "Glass",
    renderBucket: 1,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR, EMISSIVE_MULT],
  },
  {
    filename: "decal.sps",
    displayName: "Decal",
    category: "Decal",
    renderBucket: 2,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR],
  },
  {
    filename: "decal_normal.sps",
    displayName: "Decal + Normal",
    category: "Decal",
    renderBucket: 2,
    textureParams: [DIFFUSE, BUMP],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS],
  },
  {
    filename: "decal_normal_only.sps",
    displayName: "Decal Normal Only",
    category: "Decal",
    renderBucket: 2,
    textureParams: [BUMP],
    vectorParams: [BUMPINESS],
  },
  {
    filename: "decal_spec_only.sps",
    displayName: "Decal Spec Only",
    category: "Decal",
    renderBucket: 2,
    textureParams: [DIFFUSE, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "mirror_default.sps",
    displayName: "Mirror Default",
    category: "Mirror",
    renderBucket: 0,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR],
  },
  {
    filename: "mirror_decal.sps",
    displayName: "Mirror Decal",
    category: "Mirror",
    renderBucket: 2,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR],
  },
  {
    filename: "trees.sps",
    displayName: "Trees",
    category: "Vegetation",
    renderBucket: 0,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR],
  },
  {
    filename: "trees_normal.sps",
    displayName: "Trees + Normal",
    category: "Vegetation",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS],
  },
  {
    filename: "trees_normal_spec.sps",
    displayName: "Trees + Normal + Spec",
    category: "Vegetation",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "trees_normal_spec_tnt.sps",
    displayName: "Trees Normal Spec Tint",
    category: "Vegetation",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, SPEC, TINT],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "normal_spec_tnt.sps",
    displayName: "Normal Spec Tint",
    category: "Tint",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, SPEC, TINT],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "default_tnt.sps",
    displayName: "Default Tint",
    category: "Tint",
    renderBucket: 0,
    textureParams: [DIFFUSE, TINT],
    vectorParams: [MAT_DIFFUSE_COLOR],
  },
  {
    filename: "normal_tnt.sps",
    displayName: "Normal Tint",
    category: "Tint",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, TINT],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS],
  },
  {
    filename: "spec_tnt.sps",
    displayName: "Specular Tint",
    category: "Tint",
    renderBucket: 0,
    textureParams: [DIFFUSE, SPEC, TINT],
    vectorParams: [MAT_DIFFUSE_COLOR, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "normal_spec_detail_tnt.sps",
    displayName: "Normal Spec Detail Tint",
    category: "Tint",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, SPEC, DETAIL, TINT],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL, DETAIL_SETTINGS],
  },
  {
    filename: "normal_spec_cutout_tnt.sps",
    displayName: "Normal Spec Cutout Tint",
    category: "Tint",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, SPEC, TINT],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "normal_spec_emissive.sps",
    displayName: "Normal Spec Emissive",
    category: "Emissive",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL, EMISSIVE_MULT],
  },
  {
    filename: "normal_spec_reflect.sps",
    displayName: "Normal Spec Reflect",
    category: "Reflect",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "reflect.sps",
    displayName: "Reflect",
    category: "Reflect",
    renderBucket: 0,
    textureParams: [DIFFUSE],
    vectorParams: [MAT_DIFFUSE_COLOR, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "normal_reflect.sps",
    displayName: "Normal + Reflect",
    category: "Reflect",
    renderBucket: 0,
    textureParams: [DIFFUSE, BUMP],
    vectorParams: [MAT_DIFFUSE_COLOR, BUMPINESS, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
  {
    filename: "spec_reflect.sps",
    displayName: "Specular + Reflect",
    category: "Reflect",
    renderBucket: 0,
    textureParams: [DIFFUSE, SPEC],
    vectorParams: [MAT_DIFFUSE_COLOR, SPEC_INTENSITY, SPEC_FALLOFF, SPEC_FRESNEL],
  },
]

// Tier 2: Additional Sollumz shaders with generic Diffuse-only parameter support.
// These filenames are from the complete Sollumz shader_materials.py list.
const TIER2_SHADER_NAMES: Array<{ filename: string; displayName: string; category: string; renderBucket: number }> = [
  // Distance map variants
  { filename: "default_um.sps", displayName: "Default UM", category: "Distance", renderBucket: 0 },
  { filename: "normal_um.sps", displayName: "Normal UM", category: "Distance", renderBucket: 0 },
  { filename: "normal_spec_um.sps", displayName: "Normal Spec UM", category: "Distance", renderBucket: 0 },
  { filename: "normal_spec_detail_um.sps", displayName: "Normal Spec Detail UM", category: "Distance", renderBucket: 0 },
  // PXM (Parallax) variants
  { filename: "normal_spec_pxm.sps", displayName: "Normal Spec PXM", category: "Parallax", renderBucket: 0 },
  { filename: "normal_spec_pxm_tnt.sps", displayName: "Normal Spec PXM Tint", category: "Parallax", renderBucket: 0 },
  { filename: "normal_pxm.sps", displayName: "Normal PXM", category: "Parallax", renderBucket: 0 },
  // Terrain
  { filename: "terrain_cb_w_4lyr.sps", displayName: "Terrain CB 4 Layer", category: "Terrain", renderBucket: 0 },
  { filename: "terrain_cb_w_4lyr_lod.sps", displayName: "Terrain CB 4 Layer LOD", category: "Terrain", renderBucket: 0 },
  { filename: "terrain_cb_w_4lyr_2tex.sps", displayName: "Terrain CB 4 Layer 2Tex", category: "Terrain", renderBucket: 0 },
  { filename: "terrain_cb_w_4lyr_2tex_blend.sps", displayName: "Terrain CB 4 Layer 2Tex Blend", category: "Terrain", renderBucket: 0 },
  // Vehicle
  { filename: "vehicle_basic.sps", displayName: "Vehicle Basic", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_basic2.sps", displayName: "Vehicle Basic 2", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint1.sps", displayName: "Vehicle Paint 1", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint2.sps", displayName: "Vehicle Paint 2", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint3.sps", displayName: "Vehicle Paint 3", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint3_enveff.sps", displayName: "Vehicle Paint 3 EnvEff", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint4.sps", displayName: "Vehicle Paint 4", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint4_enveff.sps", displayName: "Vehicle Paint 4 EnvEff", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint5_enveff.sps", displayName: "Vehicle Paint 5 EnvEff", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint6_enveff.sps", displayName: "Vehicle Paint 6 EnvEff", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint7_enveff.sps", displayName: "Vehicle Paint 7 EnvEff", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint8_enveff.sps", displayName: "Vehicle Paint 8 EnvEff", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_paint9.sps", displayName: "Vehicle Paint 9", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_mesh.sps", displayName: "Vehicle Mesh", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_mesh2_enveff.sps", displayName: "Vehicle Mesh 2 EnvEff", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_interior.sps", displayName: "Vehicle Interior", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_interior2.sps", displayName: "Vehicle Interior 2", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_shuts.sps", displayName: "Vehicle Shuts", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_detail.sps", displayName: "Vehicle Detail", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_detail2.sps", displayName: "Vehicle Detail 2", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_generic.sps", displayName: "Vehicle Generic", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_lights.sps", displayName: "Vehicle Lights", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_lights2.sps", displayName: "Vehicle Lights 2", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_emissive_alpha.sps", displayName: "Vehicle Emissive Alpha", category: "Vehicle", renderBucket: 1 },
  { filename: "vehicle_emissive_opaque.sps", displayName: "Vehicle Emissive Opaque", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_tire.sps", displayName: "Vehicle Tire", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_tire_emissive.sps", displayName: "Vehicle Tire Emissive", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_vehglass.sps", displayName: "Vehicle Glass", category: "Vehicle", renderBucket: 1 },
  { filename: "vehicle_vehglass_inner.sps", displayName: "Vehicle Glass Inner", category: "Vehicle", renderBucket: 1 },
  { filename: "vehicle_decal.sps", displayName: "Vehicle Decal", category: "Vehicle", renderBucket: 2 },
  { filename: "vehicle_decal2.sps", displayName: "Vehicle Decal 2", category: "Vehicle", renderBucket: 2 },
  { filename: "vehicle_blurredrotor.sps", displayName: "Vehicle Blurred Rotor", category: "Vehicle", renderBucket: 1 },
  { filename: "vehicle_blurredrotor_emissive.sps", displayName: "Vehicle Blurred Rotor Emissive", category: "Vehicle", renderBucket: 1 },
  { filename: "vehicle_cloth.sps", displayName: "Vehicle Cloth", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_cloth2.sps", displayName: "Vehicle Cloth 2", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_nosplash.sps", displayName: "Vehicle No Splash", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_track.sps", displayName: "Vehicle Track", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_track2.sps", displayName: "Vehicle Track 2", category: "Vehicle", renderBucket: 0 },
  { filename: "vehicle_track_emissive.sps", displayName: "Vehicle Track Emissive", category: "Vehicle", renderBucket: 0 },
  // Cloth / Character
  { filename: "cloth_default.sps", displayName: "Cloth Default", category: "Cloth", renderBucket: 0 },
  { filename: "cloth_normal_spec.sps", displayName: "Cloth Normal Spec", category: "Cloth", renderBucket: 0 },
  { filename: "cloth_normal_spec_alpha.sps", displayName: "Cloth Normal Spec Alpha", category: "Cloth", renderBucket: 1 },
  { filename: "cloth_normal_spec_cutout.sps", displayName: "Cloth Normal Spec Cutout", category: "Cloth", renderBucket: 0 },
  { filename: "cloth_normal_spec_tnt.sps", displayName: "Cloth Normal Spec Tint", category: "Cloth", renderBucket: 0 },
  // Ped
  { filename: "ped_default.sps", displayName: "Ped Default", category: "Ped", renderBucket: 0 },
  { filename: "ped.sps", displayName: "Ped", category: "Ped", renderBucket: 0 },
  { filename: "ped_alpha.sps", displayName: "Ped Alpha", category: "Ped", renderBucket: 1 },
  { filename: "ped_decal.sps", displayName: "Ped Decal", category: "Ped", renderBucket: 2 },
  { filename: "ped_fur.sps", displayName: "Ped Fur", category: "Ped", renderBucket: 0 },
  { filename: "ped_hair_cutout_alpha.sps", displayName: "Ped Hair Cutout Alpha", category: "Ped", renderBucket: 1 },
  { filename: "ped_hair_spiked.sps", displayName: "Ped Hair Spiked", category: "Ped", renderBucket: 0 },
  // Water / Nature
  { filename: "water_fountain.sps", displayName: "Water Fountain", category: "Water", renderBucket: 1 },
  { filename: "water_poolenv.sps", displayName: "Water Pool Env", category: "Water", renderBucket: 1 },
  { filename: "water_riverlod.sps", displayName: "Water River LOD", category: "Water", renderBucket: 1 },
  { filename: "water_riverocean.sps", displayName: "Water River Ocean", category: "Water", renderBucket: 1 },
  { filename: "water_terrainfoam.sps", displayName: "Water Terrain Foam", category: "Water", renderBucket: 1 },
  { filename: "water_decal.sps", displayName: "Water Decal", category: "Water", renderBucket: 2 },
  // Grass
  { filename: "grass.sps", displayName: "Grass", category: "Vegetation", renderBucket: 0 },
  { filename: "grass_batch.sps", displayName: "Grass Batch", category: "Vegetation", renderBucket: 0 },
  { filename: "grass_fur.sps", displayName: "Grass Fur", category: "Vegetation", renderBucket: 0 },
  { filename: "grass_fur_mask.sps", displayName: "Grass Fur Mask", category: "Vegetation", renderBucket: 0 },
  // Clouds / Sky
  { filename: "clouds_anim.sps", displayName: "Clouds Animated", category: "Sky", renderBucket: 1 },
  { filename: "clouds_altitude.sps", displayName: "Clouds Altitude", category: "Sky", renderBucket: 1 },
  { filename: "clouds_fast.sps", displayName: "Clouds Fast", category: "Sky", renderBucket: 1 },
  { filename: "clouds_fog.sps", displayName: "Clouds Fog", category: "Sky", renderBucket: 1 },
  { filename: "clouds_soft.sps", displayName: "Clouds Soft", category: "Sky", renderBucket: 1 },
  // Wire
  { filename: "cable.sps", displayName: "Cable", category: "Wire", renderBucket: 0 },
  // Misc
  { filename: "default_noedge.sps", displayName: "Default No Edge", category: "Standard", renderBucket: 0 },
  { filename: "normal_spec_decal.sps", displayName: "Normal Spec Decal", category: "Decal", renderBucket: 2 },
  { filename: "normal_spec_decal_tnt.sps", displayName: "Normal Spec Decal Tint", category: "Decal", renderBucket: 2 },
  { filename: "normal_spec_decal_detail.sps", displayName: "Normal Spec Decal Detail", category: "Decal", renderBucket: 2 },
  { filename: "spec_decal.sps", displayName: "Spec Decal", category: "Decal", renderBucket: 2 },
  { filename: "decal_diff_only_um.sps", displayName: "Decal Diff Only UM", category: "Decal", renderBucket: 2 },
  { filename: "decal_tnt.sps", displayName: "Decal Tint", category: "Decal", renderBucket: 2 },
  { filename: "decal_glue.sps", displayName: "Decal Glue", category: "Decal", renderBucket: 2 },
  { filename: "decal_emissivenight_only.sps", displayName: "Decal Emissive Night Only", category: "Decal", renderBucket: 2 },
  { filename: "decal_emissive_only.sps", displayName: "Decal Emissive Only", category: "Decal", renderBucket: 2 },
  { filename: "decal_amb_only.sps", displayName: "Decal Ambient Only", category: "Decal", renderBucket: 2 },
  { filename: "decal_dirt.sps", displayName: "Decal Dirt", category: "Decal", renderBucket: 2 },
  { filename: "normal_decal.sps", displayName: "Normal Decal", category: "Decal", renderBucket: 2 },
  { filename: "normal_cutout.sps", displayName: "Normal Cutout", category: "Cutout", renderBucket: 0 },
  { filename: "normal_spec_cutout.sps", displayName: "Normal Spec Cutout", category: "Cutout", renderBucket: 0 },
  { filename: "spec_cutout.sps", displayName: "Spec Cutout", category: "Cutout", renderBucket: 0 },
  { filename: "default_spec.sps", displayName: "Default Spec", category: "Standard", renderBucket: 0 },
  { filename: "normal_spec_batch.sps", displayName: "Normal Spec Batch", category: "Normal Map", renderBucket: 0 },
  { filename: "normal_batch.sps", displayName: "Normal Batch", category: "Normal Map", renderBucket: 0 },
  { filename: "emissive_speclum.sps", displayName: "Emissive Spec Lum", category: "Emissive", renderBucket: 0 },
  { filename: "emissive_tnt.sps", displayName: "Emissive Tint", category: "Emissive", renderBucket: 0 },
  { filename: "emissivenight_alpha.sps", displayName: "Emissive Night Alpha", category: "Emissive", renderBucket: 1 },
  { filename: "emissivenight_geomnightonly.sps", displayName: "Emissive Night Geom Night Only", category: "Emissive", renderBucket: 0 },
  { filename: "emissive_additive_uv_alpha.sps", displayName: "Emissive Additive UV Alpha", category: "Emissive", renderBucket: 1 },
  { filename: "glass_env.sps", displayName: "Glass Env", category: "Glass", renderBucket: 1 },
  { filename: "glass_breakable.sps", displayName: "Glass Breakable", category: "Glass", renderBucket: 1 },
  { filename: "glass_breakable_screendooralpha.sps", displayName: "Glass Breakable Screen Door", category: "Glass", renderBucket: 1 },
  { filename: "glass_displacement.sps", displayName: "Glass Displacement", category: "Glass", renderBucket: 1 },
  { filename: "glass_emissive_alpha.sps", displayName: "Glass Emissive Alpha", category: "Glass", renderBucket: 1 },
  { filename: "glass_emissivenight.sps", displayName: "Glass Emissive Night", category: "Glass", renderBucket: 1 },
  { filename: "glass_emissivenight_alpha.sps", displayName: "Glass Emissive Night Alpha", category: "Glass", renderBucket: 1 },
  { filename: "glass_pv.sps", displayName: "Glass PV", category: "Glass", renderBucket: 1 },
  { filename: "glass_pv_env.sps", displayName: "Glass PV Env", category: "Glass", renderBucket: 1 },
  { filename: "glass_reflect.sps", displayName: "Glass Reflect", category: "Glass", renderBucket: 1 },
  { filename: "normal_spec_reflect_alpha.sps", displayName: "Normal Spec Reflect Alpha", category: "Reflect", renderBucket: 1 },
  { filename: "normal_spec_reflect_emissivenight.sps", displayName: "Normal Spec Reflect Emissive Night", category: "Reflect", renderBucket: 0 },
  { filename: "normal_spec_reflect_decal.sps", displayName: "Normal Spec Reflect Decal", category: "Reflect", renderBucket: 2 },
  { filename: "normal_reflect_alpha.sps", displayName: "Normal Reflect Alpha", category: "Reflect", renderBucket: 1 },
  { filename: "normal_reflect_decal.sps", displayName: "Normal Reflect Decal", category: "Reflect", renderBucket: 2 },
  { filename: "reflect_alpha.sps", displayName: "Reflect Alpha", category: "Reflect", renderBucket: 1 },
  { filename: "reflect_decal.sps", displayName: "Reflect Decal", category: "Reflect", renderBucket: 2 },
  { filename: "normal_detail_dpm.sps", displayName: "Normal Detail DPM", category: "Detail", renderBucket: 0 },
  { filename: "normal_spec_detail_dpm.sps", displayName: "Normal Spec Detail DPM", category: "Detail", renderBucket: 0 },
  { filename: "normal_spec_detail_dpm_tnt.sps", displayName: "Normal Spec Detail DPM Tint", category: "Detail", renderBucket: 0 },
  { filename: "normal_spec_detail_dpm_vertdecal_tnt.sps", displayName: "Normal Spec Detail DPM Vert Decal Tint", category: "Detail", renderBucket: 0 },
]

// Build Tier 2 shaders with generic DiffuseSampler only
const TIER2_SHADERS: ShaderDef[] = TIER2_SHADER_NAMES.map((s) => ({
  filename: s.filename,
  displayName: s.displayName,
  category: s.category,
  renderBucket: s.renderBucket,
  textureParams: [DIFFUSE],
  vectorParams: [MAT_DIFFUSE_COLOR],
}))

// Complete shader map
export const ALL_SHADERS: ShaderDef[] = [...TIER1_SHADERS, ...TIER2_SHADERS]

// Lookup map by filename
export const SHADER_MAP: Map<string, ShaderDef> = new Map(
  ALL_SHADERS.map((s) => [s.filename, s])
)

// Get all unique categories in display order
export const SHADER_CATEGORIES: string[] = [
  "Standard",
  "Normal Map",
  "Specular",
  "Detail",
  "Emissive",
  "Alpha",
  "Cutout",
  "Glass",
  "Decal",
  "Mirror",
  "Reflect",
  "Vegetation",
  "Tint",
  "Parallax",
  "Distance",
  "Terrain",
  "Vehicle",
  "Cloth",
  "Ped",
  "Water",
  "Sky",
  "Wire",
]

// Group shaders by category for the dropdown
export function getShadersByCategory(): Map<string, ShaderDef[]> {
  const groups = new Map<string, ShaderDef[]>()
  for (const cat of SHADER_CATEGORIES) {
    const shaders = ALL_SHADERS.filter((s) => s.category === cat)
    if (shaders.length > 0) {
      groups.set(cat, shaders)
    }
  }
  return groups
}

export const DEFAULT_SHADER = SHADER_MAP.get("default.sps")!
