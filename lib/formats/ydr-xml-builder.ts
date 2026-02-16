/**
 * YDR XML Builder - Generates CodeWalker-compatible .ydr.xml files.
 *
 * This implements the XML serialization format that CodeWalker can compile
 * into native binary .ydr (RAGE drawable) files for GTA V / FiveM.
 *
 * Based on the Sollumz ydrexport.py and cwxml drawable.py XML structures.
 */

import type { ParsedMesh, MaterialConfig } from "../store"
import { SHADER_MAP, DEFAULT_SHADER } from "../shaders/shader-defs"

interface BoundingBox {
  min: [number, number, number]
  max: [number, number, number]
}

interface BoundingSphere {
  center: [number, number, number]
  radius: number
}

interface TextureEntry {
  name: string
  width: number
  height: number
}

// XML escaping
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

// Format a float with fixed precision
function f(n: number, decimals = 6): string {
  return n.toFixed(decimals)
}

// Calculate bounding box for a set of positions
function calcBounds(positions: Float32Array): BoundingBox {
  let minX = Infinity, minY = Infinity, minZ = Infinity
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i]
    const y = positions[i + 1]
    const z = positions[i + 2]
    if (x < minX) minX = x
    if (y < minY) minY = y
    if (z < minZ) minZ = z
    if (x > maxX) maxX = x
    if (y > maxY) maxY = y
    if (z > maxZ) maxZ = z
  }

  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
  }
}

// Calculate bounding sphere from bounding box
function calcSphere(bb: BoundingBox): BoundingSphere {
  const cx = (bb.min[0] + bb.max[0]) / 2
  const cy = (bb.min[1] + bb.max[1]) / 2
  const cz = (bb.min[2] + bb.max[2]) / 2
  const dx = bb.max[0] - bb.min[0]
  const dy = bb.max[1] - bb.min[1]
  const dz = bb.max[2] - bb.min[2]
  const radius = Math.sqrt(dx * dx + dy * dy + dz * dz) / 2

  return { center: [cx, cy, cz], radius }
}

// Merge multiple bounding boxes
function mergeBounds(boxes: BoundingBox[]): BoundingBox {
  let minX = Infinity, minY = Infinity, minZ = Infinity
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity
  for (const bb of boxes) {
    if (bb.min[0] < minX) minX = bb.min[0]
    if (bb.min[1] < minY) minY = bb.min[1]
    if (bb.min[2] < minZ) minZ = bb.min[2]
    if (bb.max[0] > maxX) maxX = bb.max[0]
    if (bb.max[1] > maxY) maxY = bb.max[1]
    if (bb.max[2] > maxZ) maxZ = bb.max[2]
  }
  return { min: [minX, minY, minZ], max: [maxX, maxY, maxZ] }
}

/** Build the ShaderGroup XML section */
function buildShaderGroup(
  materials: MaterialConfig[],
  textures: TextureEntry[],
  propName: string
): string {
  const lines: string[] = []
  lines.push("  <ShaderGroup>")

  // TextureDictionary
  lines.push("    <TextureDictionary>")
  if (textures.length > 0) {
    lines.push("      <Items>")
    for (const tex of textures) {
      lines.push("        <Item>")
      lines.push(`          <Name>${esc(tex.name)}</Name>`)
      lines.push(`          <Unk32 value="0" />`)
      lines.push(`          <Usage>DIFFUSE</Usage>`)
      lines.push(`          <UsageFlags>NOT_HALF</UsageFlags>`)
      lines.push(`          <ExtraFlags value="0" />`)
      lines.push(`          <Width value="${tex.width}" />`)
      lines.push(`          <Height value="${tex.height}" />`)
      lines.push(`          <MipLevels value="1" />`)
      lines.push(`          <Format>D3DFMT_A8R8G8B8</Format>`)
      lines.push(`          <FileName>${esc(tex.name)}.dds</FileName>`)
      lines.push("        </Item>")
    }
    lines.push("      </Items>")
  }
  lines.push("    </TextureDictionary>")

  // Shaders
  lines.push("    <Shaders>")
  lines.push("      <Items>")
  for (const mat of materials) {
    const shaderDef = SHADER_MAP.get(mat.shaderName) || DEFAULT_SHADER
    lines.push("        <Item>")
    lines.push(`          <Name>${esc(shaderDef.filename.replace(".sps", ""))}</Name>`)
    lines.push(`          <FileName>${esc(shaderDef.filename)}</FileName>`)
    lines.push(`          <RenderBucket value="${shaderDef.renderBucket}" />`)

    // Parameters
    lines.push("          <Parameters>")

    // Texture parameters
    for (const tp of shaderDef.textureParams) {
      const texSlot = mat.textures[tp.name]
      const texName = texSlot?.file
        ? sanitizeTextureName(texSlot.file.name, propName, tp.name)
        : ""
      lines.push(`            <Item name="${esc(tp.name)}" type="Texture">`)
      lines.push(`              <Name>${esc(texName)}</Name>`)
      lines.push("            </Item>")
    }

    // Vector parameters
    for (const vp of shaderDef.vectorParams) {
      const val = mat.vectorParams[vp.name] || vp.default
      lines.push(
        `            <Item name="${esc(vp.name)}" type="Vector" x="${f(val[0])}" y="${f(val[1])}" z="${f(val[2])}" w="${f(val[3])}" />`
      )
    }

    lines.push("          </Parameters>")
    lines.push("        </Item>")
  }
  lines.push("      </Items>")
  lines.push("    </Shaders>")
  lines.push("  </ShaderGroup>")

  return lines.join("\n")
}

/** Build a Geometry XML section for a single mesh */
function buildGeometry(
  mesh: ParsedMesh,
  shaderIndex: number
): { xml: string; bounds: BoundingBox } {
  const bounds = calcBounds(mesh.positions)
  const hasColors = mesh.colors !== null
  const lines: string[] = []

  lines.push("            <Item>")
  lines.push(`              <ShaderIndex value="${shaderIndex}" />`)
  lines.push(`              <BoundingBoxMin x="${f(bounds.min[0])}" y="${f(bounds.min[1])}" z="${f(bounds.min[2])}" />`)
  lines.push(`              <BoundingBoxMax x="${f(bounds.max[0])}" y="${f(bounds.max[1])}" z="${f(bounds.max[2])}" />`)

  // Vertex Buffer
  lines.push("              <VertexBuffer>")
  lines.push(`                <Flags value="0" />`)
  lines.push(`                <Layout type="GTAV1">`)
  lines.push(`                  <Position />`)
  lines.push(`                  <Normal />`)
  lines.push(`                  <Colour0 />`)
  lines.push(`                  <TexCoord0 />`)
  lines.push(`                </Layout>`)
  lines.push(`                <Data2>`)

  // Write vertex data
  const vertCount = mesh.positions.length / 3
  for (let i = 0; i < vertCount; i++) {
    const px = mesh.positions[i * 3]
    const py = mesh.positions[i * 3 + 1]
    const pz = mesh.positions[i * 3 + 2]

    const nx = mesh.normals[i * 3]
    const ny = mesh.normals[i * 3 + 1]
    const nz = mesh.normals[i * 3 + 2]

    // Vertex color: default white if not present
    let cr = 255, cg = 255, cb = 255, ca = 255
    if (hasColors && mesh.colors) {
      cr = Math.round(mesh.colors[i * 4] * 255)
      cg = Math.round(mesh.colors[i * 4 + 1] * 255)
      cb = Math.round(mesh.colors[i * 4 + 2] * 255)
      ca = Math.round(mesh.colors[i * 4 + 3] * 255)
    }

    const u = mesh.uvs[i * 2] || 0
    const v = mesh.uvs[i * 2 + 1] || 0

    // Format: Position / Normal / Colour0 / TexCoord0
    lines.push(
      `                  ${f(px)} ${f(py)} ${f(pz)} / ${f(nx)} ${f(ny)} ${f(nz)} / ${cr} ${cg} ${cb} ${ca} / ${f(u, 8)} ${f(v, 8)}`
    )
  }

  lines.push(`                </Data2>`)
  lines.push("              </VertexBuffer>")

  // Index Buffer
  lines.push("              <IndexBuffer>")
  lines.push(`                <Data>`)

  // Write triangle indices
  const triCount = mesh.indices.length / 3
  for (let i = 0; i < triCount; i++) {
    const i0 = mesh.indices[i * 3]
    const i1 = mesh.indices[i * 3 + 1]
    const i2 = mesh.indices[i * 3 + 2]
    lines.push(`                  ${i0} ${i1} ${i2}`)
  }

  lines.push(`                </Data>`)
  lines.push("              </IndexBuffer>")
  lines.push("            </Item>")

  return { xml: lines.join("\n"), bounds }
}

/** Sanitize a texture name for use in the XML */
function sanitizeTextureName(
  filename: string,
  propName: string,
  samplerName: string
): string {
  const base = filename.replace(/\.[^.]+$/, "")
  const clean = base.replace(/[^a-zA-Z0-9_]/g, "_")
  return `${propName}_${clean}`
}

export interface YdrBuildResult {
  xml: string
  textureEntries: TextureEntry[]
  bounds: BoundingBox
  sphere: BoundingSphere
}

/** Build the complete .ydr.xml string */
export function buildYdrXml(
  meshes: ParsedMesh[],
  materials: MaterialConfig[],
  propName: string,
  lodDistHigh: number,
  lodDistMed: number,
  lodDistLow: number,
  lodDistVlow: number
): YdrBuildResult {
  // Collect all textures referenced by materials
  const textureEntries: TextureEntry[] = []
  const textureNameSet = new Set<string>()

  for (const mat of materials) {
    const shaderDef = SHADER_MAP.get(mat.shaderName) || DEFAULT_SHADER
    for (const tp of shaderDef.textureParams) {
      const texSlot = mat.textures[tp.name]
      if (texSlot?.file) {
        const texName = sanitizeTextureName(texSlot.file.name, propName, tp.name)
        if (!textureNameSet.has(texName)) {
          textureNameSet.add(texName)
          textureEntries.push({
            name: texName,
            width: texSlot.width || 512,
            height: texSlot.height || 512,
          })
        }
      }
    }
  }

  // Build geometries and collect bounds
  const geometryXmls: string[] = []
  const allBounds: BoundingBox[] = []

  // Group meshes by material
  for (const mesh of meshes) {
    const shaderIndex = mesh.materialIndex
    const { xml, bounds } = buildGeometry(mesh, shaderIndex)
    geometryXmls.push(xml)
    allBounds.push(bounds)
  }

  const globalBounds =
    allBounds.length > 0
      ? mergeBounds(allBounds)
      : { min: [0, 0, 0] as [number, number, number], max: [0, 0, 0] as [number, number, number] }
  const globalSphere = calcSphere(globalBounds)

  // Build the XML
  const lines: string[] = []
  lines.push(`<?xml version="1.0" encoding="UTF-8"?>`)
  lines.push(`<Drawable>`)
  lines.push(`  <Name>${esc(propName)}</Name>`)
  lines.push(
    `  <BoundingSphereCenter x="${f(globalSphere.center[0])}" y="${f(globalSphere.center[1])}" z="${f(globalSphere.center[2])}" />`
  )
  lines.push(`  <BoundingSphereRadius value="${f(globalSphere.radius)}" />`)
  lines.push(
    `  <BoundingBoxMin x="${f(globalBounds.min[0])}" y="${f(globalBounds.min[1])}" z="${f(globalBounds.min[2])}" />`
  )
  lines.push(
    `  <BoundingBoxMax x="${f(globalBounds.max[0])}" y="${f(globalBounds.max[1])}" z="${f(globalBounds.max[2])}" />`
  )
  lines.push(`  <LodDistHigh value="${f(lodDistHigh, 6)}" />`)
  lines.push(`  <LodDistMed value="${f(lodDistMed, 6)}" />`)
  lines.push(`  <LodDistLow value="${f(lodDistLow, 6)}" />`)
  lines.push(`  <LodDistVlow value="${f(lodDistVlow, 6)}" />`)
  lines.push(`  <FlagsHigh value="1" />`)
  lines.push(`  <FlagsMed value="0" />`)
  lines.push(`  <FlagsLow value="0" />`)
  lines.push(`  <FlagsVlow value="0" />`)

  // ShaderGroup
  lines.push(buildShaderGroup(materials, textureEntries, propName))

  // Skeleton (empty for props)
  lines.push(`  <Skeleton />`)

  // DrawableModelsHigh
  lines.push(`  <DrawableModelsHigh>`)
  lines.push(`    <Item>`)
  lines.push(`      <RenderMask value="255" />`)
  lines.push(`      <Flags value="0" />`)
  lines.push(`      <HasSkin value="0" />`)
  lines.push(`      <Unknown1 value="0" />`)
  lines.push(`      <BoneIndex value="0" />`)
  lines.push(`      <MatrixCount value="0" />`)
  lines.push(`      <Geometries>`)
  for (const geoXml of geometryXmls) {
    lines.push(geoXml)
  }
  lines.push(`      </Geometries>`)
  lines.push(`    </Item>`)
  lines.push(`  </DrawableModelsHigh>`)

  // Empty LOD levels
  lines.push(`  <DrawableModelsMedium />`)
  lines.push(`  <DrawableModelsLow />`)
  lines.push(`  <DrawableModelsVeryLow />`)

  lines.push(`</Drawable>`)

  return {
    xml: lines.join("\n"),
    textureEntries,
    bounds: globalBounds,
    sphere: globalSphere,
  }
}
