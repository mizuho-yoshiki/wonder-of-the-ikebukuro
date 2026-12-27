// Metres and radians, shared by the survey, the original door controllers
// and the fitted meshes. The public entrances keep their existing clearance.
export const cafeArc = { start: -0.251, span: 0.766, count: 12, radius: 19, back: 25.1 }
export const cafeDoorAngle = cafeArc.start + 2 * (cafeArc.span / cafeArc.count)
// Both the theatre and the café currently use this standard two-leaf slider.
// Keep the theatre independent of the café's polar coordinate and dimensions.
export const slidingSpan = 2.352
export const slidingTravel = 1.13
export const cafeEntry = { radius: 18.81, span: slidingSpan }
export const pubDoor = { centre: 0.33, span: 1.39 }
export const leafTravel = 0.48
