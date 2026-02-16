import { create } from "zustand"
import type { ShaderDef } from "./shaders/shader-defs"
import { DEFAULT_SHADER, SHADER_MAP } from "./shaders/shader-defs"
import type * as THREE from "three"

export interface TextureSlot {
  file: File | null
  previewUrl: string | null
  width: number
  height: number
}

export interface MaterialConfig {
  name: string
  shaderName: string
  textures: Record<string, TextureSlot>
  vectorParams: Record<string, [number, number, number, number]>
}

export interface ParsedMesh {
  name: string
  positions: Float32Array
  normals: Float32Array
  uvs: Float32Array
  colors: Float32Array | null
  indices: Uint32Array
  materialIndex: number
}

export interface ParsedModel {
  name: string
  meshes: ParsedMesh[]
  materialNames: string[]
  scene: THREE.Group | null
}

export interface ModelStats {
  vertices: number
  faces: number
  materials: number
  meshes: number
}

export interface AppState {
  // Model
  modelFile: File | null
  additionalFiles: File[]
  parsedModel: ParsedModel | null
  modelStats: ModelStats | null
  propName: string
  isLoading: boolean
  loadError: string | null

  // Materials
  materials: MaterialConfig[]

  // Export settings
  lodDistHigh: number
  lodDistMed: number
  lodDistLow: number
  lodDistVlow: number
  embedTextures: boolean

  // Export state
  isExporting: boolean
  exportProgress: string

  // Actions
  setPropName: (name: string) => void
  setModelFile: (file: File, additional?: File[]) => void
  setParsedModel: (model: ParsedModel) => void
  setLoadError: (error: string | null) => void
  setIsLoading: (loading: boolean) => void
  updateMaterialShader: (index: number, shaderFilename: string) => void
  updateMaterialTexture: (
    index: number,
    samplerName: string,
    slot: TextureSlot
  ) => void
  updateMaterialVectorParam: (
    index: number,
    paramName: string,
    value: [number, number, number, number]
  ) => void
  setLodDistances: (high: number, med: number, low: number, vlow: number) => void
  setEmbedTextures: (embed: boolean) => void
  setIsExporting: (exporting: boolean) => void
  setExportProgress: (progress: string) => void
  reset: () => void
}

function createDefaultMaterial(name: string, shader: ShaderDef = DEFAULT_SHADER): MaterialConfig {
  const textures: Record<string, TextureSlot> = {}
  for (const tp of shader.textureParams) {
    textures[tp.name] = { file: null, previewUrl: null, width: 0, height: 0 }
  }
  const vectorParams: Record<string, [number, number, number, number]> = {}
  for (const vp of shader.vectorParams) {
    vectorParams[vp.name] = [...vp.default]
  }
  return { name, shaderName: shader.filename, textures, vectorParams }
}

const initialState = {
  modelFile: null,
  additionalFiles: [],
  parsedModel: null,
  modelStats: null,
  propName: "prop_custom",
  isLoading: false,
  loadError: null,
  materials: [],
  lodDistHigh: 9998,
  lodDistMed: 0,
  lodDistLow: 0,
  lodDistVlow: 0,
  embedTextures: true,
  isExporting: false,
  exportProgress: "",
}

export const useAppStore = create<AppState>((set) => ({
  ...initialState,

  setPropName: (name) => set({ propName: name }),

  setModelFile: (file, additional) =>
    set({
      modelFile: file,
      additionalFiles: additional || [],
      loadError: null,
    }),

  setParsedModel: (model) => {
    const stats: ModelStats = {
      vertices: model.meshes.reduce((acc, m) => acc + m.positions.length / 3, 0),
      faces: model.meshes.reduce((acc, m) => acc + m.indices.length / 3, 0),
      materials: model.materialNames.length,
      meshes: model.meshes.length,
    }

    const materials = model.materialNames.map((name) =>
      createDefaultMaterial(name)
    )

    set({
      parsedModel: model,
      modelStats: stats,
      materials,
      propName: model.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_]/g, "_"),
      isLoading: false,
      loadError: null,
    })
  },

  setLoadError: (error) => set({ loadError: error, isLoading: false }),
  setIsLoading: (loading) => set({ isLoading: loading }),

  updateMaterialShader: (index, shaderFilename) =>
    set((state) => {
      const materials = [...state.materials]
      const mat = { ...materials[index] }
      const shader = SHADER_MAP.get(shaderFilename) || DEFAULT_SHADER

      // Rebuild texture slots for new shader, preserving any matching textures
      const newTextures: Record<string, TextureSlot> = {}
      for (const tp of shader.textureParams) {
        newTextures[tp.name] = mat.textures[tp.name] || {
          file: null,
          previewUrl: null,
          width: 0,
          height: 0,
        }
      }

      // Rebuild vector params with new defaults
      const newVectorParams: Record<string, [number, number, number, number]> =
        {}
      for (const vp of shader.vectorParams) {
        newVectorParams[vp.name] = mat.vectorParams[vp.name] || [...vp.default]
      }

      mat.shaderName = shaderFilename
      mat.textures = newTextures
      mat.vectorParams = newVectorParams
      materials[index] = mat
      return { materials }
    }),

  updateMaterialTexture: (index, samplerName, slot) =>
    set((state) => {
      const materials = [...state.materials]
      const mat = { ...materials[index] }
      mat.textures = { ...mat.textures, [samplerName]: slot }
      materials[index] = mat
      return { materials }
    }),

  updateMaterialVectorParam: (index, paramName, value) =>
    set((state) => {
      const materials = [...state.materials]
      const mat = { ...materials[index] }
      mat.vectorParams = { ...mat.vectorParams, [paramName]: value }
      materials[index] = mat
      return { materials }
    }),

  setLodDistances: (high, med, low, vlow) =>
    set({ lodDistHigh: high, lodDistMed: med, lodDistLow: low, lodDistVlow: vlow }),

  setEmbedTextures: (embed) => set({ embedTextures: embed }),
  setIsExporting: (exporting) => set({ isExporting: exporting }),
  setExportProgress: (progress) => set({ exportProgress: progress }),

  reset: () => set(initialState),
}))
