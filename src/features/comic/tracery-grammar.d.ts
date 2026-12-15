declare module "tracery-grammar" {
  export interface TraceryGrammar {
    addModifiers(modifiers: Record<string, (s: string, params?: string[]) => string>): void;
    flatten(rule: string): string;
    pushRules(key: string, rules: string[]): void;
    popRules(key: string): void;
  }

  export const baseEngModifiers: Record<string, (s: string, params?: string[]) => string>;
  export function createGrammar(rules: Record<string, string | string[]>): TraceryGrammar;
  export function setRng(rng: () => number): void;

  const tracery: {
    baseEngModifiers: typeof baseEngModifiers;
    createGrammar: typeof createGrammar;
    setRng: typeof setRng;
  };
  export default tracery;
}
