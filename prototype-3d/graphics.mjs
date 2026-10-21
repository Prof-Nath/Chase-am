// Resolution budgets only. No device FPS/thermal guarantees or model downgrade.
export const graphicsProfiles=Object.freeze({
 low:{scale:1.5,label:'Low · recommended first',targetFps:30},
 medium:{scale:1.2,label:'Medium · test after Low',targetFps:45},
 high:{scale:1,label:'High · sharper',targetFps:60},
});
export function applyGraphics(engine,name){const profile=graphicsProfiles[name]||graphicsProfiles.low;engine.setHardwareScalingLevel(profile.scale);engine.resize();return profile;}
