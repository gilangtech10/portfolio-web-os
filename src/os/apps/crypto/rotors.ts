/*
 * The Enigma I of the German army: three rotors out of five, reflector B and a plugboard, with the rings at A.
 * The wiring is the historical one.
 */

export const ROTORS = {
  I: { wiring: "EKMFLGDQVZNTOWYHXUSPAIBRCJ", notch: "Q" },
  II: { wiring: "AJDKSIRUXBLHWTMCQGZNPYFVOE", notch: "E" },
  III: { wiring: "BDFHJLCPRTXVZNYEIWGAKMUSQO", notch: "V" },
  IV: { wiring: "ESOVPZJAYQUIRHXLNFTGKDCMWB", notch: "J" },
  V: { wiring: "VZBRGITYUPSDNHLXAWMJQOFECK", notch: "Z" },
} as const;
const REFLECTOR = "YRUHQSLDPXNGOKMIEBFZCWVJAT";

export type RotorName = keyof typeof ROTORS;

export interface EnigmaSetup {
  /** Left, middle, right. */
  rotors: [RotorName, RotorName, RotorName];
  /** The letter in the window of each, as 0 to 25. */
  start: [number, number, number];
  /** Pairs of letters that change places, before and after the rotors: "AB CD". */
  plugs: string;
}

export interface EnigmaStep {
  in: string;
  out: string;
  /** The windows after the key was pressed. */
  windows: [number, number, number];
  /** The letter after every station: plugboard, three rotors, reflector, three back, plugboard. */
  path: string[];
}

const code = (c: string) => c.charCodeAt(0) - 65;
const char = (n: number) => String.fromCharCode(65 + n);
const wrap = (n: number) => ((n % 26) + 26) % 26;

/** The pairs that can be used: two different letters, each used once, at most ten. */
export function plugPairs(plugs: string): [string, string][] {
  const used = new Set<string>();
  const pairs: [string, string][] = [];
  for (const p of plugs.toUpperCase().match(/[A-Z]{2}/g) ?? []) {
    if (pairs.length === 10 || p[0] === p[1] || used.has(p[0]) || used.has(p[1])) continue;
    used.add(p[0]).add(p[1]);
    pairs.push([p[0], p[1]]);
  }
  return pairs;
}

/** Types the letters of `text`. Everything else has no key on the machine and is left out. */
export function enigma(text: string, setup: EnigmaSetup): EnigmaStep[] {
  const [left, middle, right] = setup.rotors.map((r) => ROTORS[r]);
  const pos: [number, number, number] = [...setup.start];
  const plug = new Map<string, string>();
  for (const [a, b] of plugPairs(setup.plugs)) plug.set(a, b).set(b, a);
  const board = (n: number) => code(plug.get(char(n)) ?? char(n));

  const forth = (n: number, wiring: string, at: number) => wrap(code(wiring[wrap(n + at)]) - at);
  const back = (n: number, wiring: string, at: number) => wrap(wiring.indexOf(char(wrap(n + at))) - at);

  return [...text.toUpperCase().replace(/[^A-Z]/g, "")].map((key) => {
    // The rotors turn before the current flows. The middle one also moves when it stands at its own notch: the double step.
    const midAtNotch = char(pos[1]) === middle.notch;
    const rightAtNotch = char(pos[2]) === right.notch;
    if (midAtNotch) pos[0] = wrap(pos[0] + 1);
    if (midAtNotch || rightAtNotch) pos[1] = wrap(pos[1] + 1);
    pos[2] = wrap(pos[2] + 1);

    let n = board(code(key));
    const path = [char(n)];
    const pass = (next: number) => path.push(char((n = next)));
    pass(forth(n, right.wiring, pos[2]));
    pass(forth(n, middle.wiring, pos[1]));
    pass(forth(n, left.wiring, pos[0]));
    pass(code(REFLECTOR[n]));
    pass(back(n, left.wiring, pos[0]));
    pass(back(n, middle.wiring, pos[1]));
    pass(back(n, right.wiring, pos[2]));
    pass(board(n));
    return { in: key, out: char(n), windows: [...pos], path };
  });
}
