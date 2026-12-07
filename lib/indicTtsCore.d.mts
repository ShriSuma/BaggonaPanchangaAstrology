export declare const INDIC_VOICE_DESCRIPTIONS: Record<string, string>;

export declare function generateIndicTtsAudioServer(
  text: string,
  lang?: string,
  customHfToken?: string
): Promise<string | null>;
