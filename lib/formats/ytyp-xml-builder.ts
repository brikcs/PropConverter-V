/**
 * YTYP XML Builder - Generates CodeWalker-compatible .ytyp.xml files.
 *
 * The YTYP defines archetype metadata for GTA V assets, including
 * bounding boxes, asset types, and texture dictionary references.
 */

interface BoundingBox {
  min: [number, number, number]
  max: [number, number, number]
}

interface BoundingSphere {
  center: [number, number, number]
  radius: number
}

function f(n: number, decimals = 6): string {
  return n.toFixed(decimals)
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

export function buildYtypXml(
  propName: string,
  bounds: BoundingBox,
  sphere: BoundingSphere,
  lodDist: number
): string {
  const lines: string[] = []
  lines.push(`<?xml version="1.0" encoding="UTF-8"?>`)
  lines.push(`<CMapTypes>`)
  lines.push(`  <extensions />`)
  lines.push(`  <archetypes>`)
  lines.push(`    <Item type="CBaseArchetypeDef">`)
  lines.push(`      <flags value="32" />`)
  lines.push(`      <specialAttribute value="0" />`)
  lines.push(`      <bbMin x="${f(bounds.min[0])}" y="${f(bounds.min[1])}" z="${f(bounds.min[2])}" />`)
  lines.push(`      <bbMax x="${f(bounds.max[0])}" y="${f(bounds.max[1])}" z="${f(bounds.max[2])}" />`)
  lines.push(`      <bsCentre x="${f(sphere.center[0])}" y="${f(sphere.center[1])}" z="${f(sphere.center[2])}" />`)
  lines.push(`      <bsRadius value="${f(sphere.radius)}" />`)
  lines.push(`      <hdTextureDist value="5.000000" />`)
  lines.push(`      <name>${esc(propName)}</name>`)
  lines.push(`      <textureDictionary>${esc(propName)}</textureDictionary>`)
  lines.push(`      <clipDictionary />`)
  lines.push(`      <drawableDictionary />`)
  lines.push(`      <physicsDictionary>${esc(propName)}</physicsDictionary>`)
  lines.push(`      <assetType>ASSET_TYPE_DRAWABLE</assetType>`)
  lines.push(`      <assetName>${esc(propName)}</assetName>`)
  lines.push(`      <extensions />`)
  lines.push(`      <lodDist value="${f(lodDist)}" />`)
  lines.push(`    </Item>`)
  lines.push(`  </archetypes>`)
  lines.push(`  <name>prop_converter_types</name>`)
  lines.push(`  <dependencies />`)
  lines.push(`  <compositeEntityTypes />`)
  lines.push(`</CMapTypes>`)

  return lines.join("\n")
}
