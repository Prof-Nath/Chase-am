// Babylon 9.31's bone.js re-export can be initialized after its dynamic glTF
// consumer in esbuild's single-file bundles. Resolve the class implementation
// directly so skeleton construction has the same module ordering as native ESM.
module.exports={loader:{'.glb':'binary','.wav':'binary'},alias:{'@babylonjs/core/Bones/bone.js':'@babylonjs/core/Bones/bone.pure.js'}};
