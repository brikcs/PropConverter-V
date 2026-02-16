/**
 * Export Pipeline - Orchestrates the full export to a downloadable ZIP.
 *
 * 1. Build .ydr.xml from meshes + materials
 * 2. Build .ytyp.xml archetype definition
 * 3. Convert all assigned textures to DDS
 * 4. Bundle everything into a ZIP file
 * 5. Trigger browser download
 */

import JSZip from "jszip"
import { saveAs } from "file-saver"
import { buildYdrXml } from "./ydr-xml-builder"
import { buildYtypXml } from "./ytyp-xml-builder"
import { encodeDDS } from "./dds-encoder"
import { SHADER_MAP, DEFAULT_SHADER } from "../shaders/shader-defs"
import type { ParsedMesh, MaterialConfig } from "../store"

function sanitizeTextureName(
  filename: string,
  propName: string,
  _samplerName: string
): string {
  const base = filename.replace(/\.[^.]+$/, "")
  const clean = base.replace(/[^a-zA-Z0-9_]/g, "_")
  return `${propName}_${clean}`
}

export async function exportToZip(
  meshes: ParsedMesh[],
  materials: MaterialConfig[],
  propName: string,
  lodDistHigh: number,
  lodDistMed: number,
  lodDistLow: number,
  lodDistVlow: number,
  embedTextures: boolean,
  onProgress: (msg: string) => void
): Promise<void> {
  const zip = new JSZip()

  // Step 1: Build YDR XML
  onProgress("Building drawable XML...")
  const ydrResult = buildYdrXml(
    meshes,
    materials,
    propName,
    lodDistHigh,
    lodDistMed,
    lodDistLow,
    lodDistVlow
  )
  zip.file(`${propName}.ydr.xml`, ydrResult.xml)

  // Step 2: Build YTYP XML
  onProgress("Building archetype XML...")
  const ytypXml = buildYtypXml(
    propName,
    ydrResult.bounds,
    ydrResult.sphere,
    lodDistHigh
  )
  zip.file(`${propName}.ytyp.xml`, ytypXml)

  // Step 3: Convert and embed textures
  if (embedTextures) {
    const processedTextures = new Set<string>()

    for (let matIdx = 0; matIdx < materials.length; matIdx++) {
      const mat = materials[matIdx]
      const shaderDef = SHADER_MAP.get(mat.shaderName) || DEFAULT_SHADER

      for (const tp of shaderDef.textureParams) {
        const texSlot = mat.textures[tp.name]
        if (!texSlot?.file) continue

        const texName = sanitizeTextureName(
          texSlot.file.name,
          propName,
          tp.name
        )

        if (processedTextures.has(texName)) continue
        processedTextures.add(texName)

        onProgress(`Converting texture: ${texSlot.file.name}...`)

        const { data } = await encodeDDS(texSlot.file)
        zip.file(`${propName}/${texName}.dds`, data)
      }
    }
  }

  // Step 4: Generate and download ZIP
  onProgress("Generating ZIP archive...")
  const blob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  })

  saveAs(blob, `${propName}.zip`)
  onProgress("Export complete!")
}
