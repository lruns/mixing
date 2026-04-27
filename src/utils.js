export const rnd  = arr => arr[Math.floor(Math.random() * arr.length)];
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => 1 - (1 - t) ** 3; // easeOutCubic
