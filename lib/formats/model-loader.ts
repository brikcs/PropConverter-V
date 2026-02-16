import * as THREE from "three"
import { OBJLoader } from "three-stdlib"
import { FBXLoader } from "three-stdlib"
import { GLTFLoader } from "three-stdlib"
import type { ParsedMesh, ParsedModel } from "../store"

function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() || ""
}

/** Extract BufferGeometry data from a Three.js object tree */
function extractMeshes(root: THREE.Group | THREE.Object3D): {
  meshes: ParsedMesh[]
  materialNames: string[]
} {
  const meshes: ParsedMesh[] = []
  const materialNameSet = new Map<string, number>()
  const materialNames: string[] = []

  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    const geo = child.geometry as THREE.BufferGeometry

    // Ensure geometry is indexed and triangulated
    let geometry = geo
    if (!geometry.index) {
      geometry = geometry.toNonIndexed()
      // Create simple sequential indices
      const count = geometry.attributes.position.count
      const indices = new Uint32Array(count)
      for (let i = 0; i < count; i++) indices[i] = i
      geometry.setIndex(new THREE.BufferAttribute(indices, 1))
    }

    // Compute normals if missing
    if (!geometry.attributes.normal) {
      geometry.computeVertexNormals()
    }

    // Get material name
    const mat = Array.isArray(child.material)
      ? child.material[0]
      : child.material
    const matName = mat?.name || `Material_${materialNames.length}`

    let materialIndex: number
    if (materialNameSet.has(matName)) {
      materialIndex = materialNameSet.get(matName)!
    } else {
      materialIndex = materialNames.length
      materialNameSet.set(matName, materialIndex)
      materialNames.push(matName)
    }

    const posAttr = geometry.attributes.position
    const normAttr = geometry.attributes.normal
    const uvAttr = geometry.attributes.uv
    const colorAttr = geometry.attributes.color

    // Apply world transform to positions and normals
    const worldMatrix = child.matrixWorld
    const normalMatrix = new THREE.Matrix3().getNormalMatrix(worldMatrix)

    const posCount = posAttr.count
    const positions = new Float32Array(posCount * 3)
    const normals = new Float32Array(posCount * 3)
    const uvs = new Float32Array(posCount * 2)
    let colors: Float32Array | null = null

    const tmpVec3 = new THREE.Vector3()
    const tmpNorm = new THREE.Vector3()

    for (let i = 0; i < posCount; i++) {
      tmpVec3.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i))
      tmpVec3.applyMatrix4(worldMatrix)
      positions[i * 3] = tmpVec3.x
      positions[i * 3 + 1] = tmpVec3.y
      positions[i * 3 + 2] = tmpVec3.z

      tmpNorm.set(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i))
      tmpNorm.applyMatrix3(normalMatrix).normalize()
      normals[i * 3] = tmpNorm.x
      normals[i * 3 + 1] = tmpNorm.y
      normals[i * 3 + 2] = tmpNorm.z

      if (uvAttr) {
        uvs[i * 2] = uvAttr.getX(i)
        // Flip V for GTA V coordinate system (OpenGL -> DirectX UV convention)
        uvs[i * 2 + 1] = 1.0 - uvAttr.getY(i)
      }
    }

    if (colorAttr) {
      colors = new Float32Array(posCount * 4)
      for (let i = 0; i < posCount; i++) {
        colors[i * 4] = colorAttr.getX(i)
        colors[i * 4 + 1] = colorAttr.getY(i)
        colors[i * 4 + 2] = colorAttr.getZ(i)
        colors[i * 4 + 3] = colorAttr.itemSize >= 4 ? (colorAttr as THREE.BufferAttribute).getW(i) : 1.0
      }
    }

    const indexAttr = geometry.index!
    const indices = new Uint32Array(indexAttr.count)
    for (let i = 0; i < indexAttr.count; i++) {
      indices[i] = indexAttr.getX(i)
    }

    meshes.push({
      name: child.name || `mesh_${meshes.length}`,
      positions,
      normals,
      uvs,
      colors,
      indices,
      materialIndex,
    })
  })

  return { meshes, materialNames }
}

/** Load a 3D model file and return parsed data */
export async function loadModel(
  file: File,
  additionalFiles: File[] = []
): Promise<ParsedModel> {
  const ext = getFileExtension(file.name)
  const arrayBuffer = await file.arrayBuffer()
  const text = new TextDecoder().decode(arrayBuffer)

  // Build a virtual file map for loaders that need additional files (e.g., MTL, textures)
  const fileMap = new Map<string, File>()
  for (const f of additionalFiles) {
    fileMap.set(f.name.toLowerCase(), f)
  }

  let scene: THREE.Group

  const manager = new THREE.LoadingManager()
  // Custom URL resolver for additional files
  manager.setURLModifier((url) => {
    const filename = url.split("/").pop()?.toLowerCase() || ""
    const found = fileMap.get(filename)
    if (found) {
      return URL.createObjectURL(found)
    }
    return url
  })

  switch (ext) {
    case "obj": {
      const loader = new OBJLoader(manager)
      scene = loader.parse(text)
      break
    }
    case "fbx": {
      const loader = new FBXLoader(manager)
      scene = loader.parse(arrayBuffer, "")
      break
    }
    case "gltf":
    case "glb": {
      const loader = new GLTFLoader(manager)
      const gltf = await new Promise<{ scene: THREE.Group }>(
        (resolve, reject) => {
          loader.parse(
            arrayBuffer,
            "",
            (result) => resolve(result as { scene: THREE.Group }),
            (error) => reject(error)
          )
        }
      )
      scene = gltf.scene
      break
    }
    default:
      throw new Error(`Unsupported file format: .${ext}`)
  }

  // Ensure world matrices are computed
  scene.updateMatrixWorld(true)

  const { meshes, materialNames } = extractMeshes(scene)

  if (meshes.length === 0) {
    throw new Error("No mesh geometry found in the model file")
  }

  // Ensure at least one material
  if (materialNames.length === 0) {
    materialNames.push("Material_0")
    for (const m of meshes) m.materialIndex = 0
  }

  return {
    name: file.name,
    meshes,
    materialNames,
    scene,
  }
}
