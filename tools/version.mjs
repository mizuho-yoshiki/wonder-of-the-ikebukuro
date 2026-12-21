// Keep numeric hotfixes as SemVer build metadata in npm, with four
// dotted numbers in game credits, the survey and the production probe.
export const gameVersion = (value) => value.replace(/\+(\d+)$/, '.$1')
