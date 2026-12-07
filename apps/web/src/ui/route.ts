/** Which lecture a hash points at. Kept apart from the lecture guide so the guide can load on demand. */
const redBlackAnchor = 'predavanja-p08-crveno-crna'; // same value as v21 red-black-practice.mjs, checked in a unit test

export function lectureAt(hash: string): string | undefined {
  if (hash === '#' + redBlackAnchor) return 'P08';
  return /^#predavanja-(p(?:0[1-9]|1[0-2]))$/.exec(hash)?.[1]?.toUpperCase();
}
