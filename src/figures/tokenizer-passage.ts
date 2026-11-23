// cspell:ignore NLLB Wikijunior Wikibooks
/**
 * The Token Tax passage: one aligned FLORES-200 dev row in four languages.
 * Light data only; this file must not import the vocabulary.
 *
 * The text is copied exactly, byte for byte, from the files named below (no
 * trimming beyond the line break, no punctuation changes). The same facts are
 * in the source registry entry `flores-200-dev-352`; tests keep them in sync.
 * Token counts are never stored here: scripts/tokenizer-example.ts computes
 * them with the pinned tokenizer and writes src/fixtures/token-tax.json.
 */

export interface PassageVersion {
  /** FLORES-200 language code, e.g. `hin_Deva`. */
  code: string;
  /** BCP 47 tag for the `lang` attribute. */
  lang: string;
  name: string;
  /** Script, in plain words. */
  script: string;
  text: string;
}

export const TOKEN_TAX_PASSAGE = {
  sourceId: "flores-200-dev-352",
  dataset: "FLORES-200",
  split: "dev",
  /** 1-based line number in every `dev/<code>.dev` file. */
  row: 352,
  archive: "https://dl.fbaipublicfiles.com/nllb/flores200_dataset.tar.gz",
  archiveSha256: "b8b0b76783024b85797e5cc75064eb83fc5288b41e9654dabc7be6ae944011f6",
  archiveLastModified: "2022-07-14",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  datasetUrl: "https://github.com/facebookresearch/flores/tree/main/flores200",
  credit: "NLLB Team (2022)",
  /** Where the English sentence originally came from, per metadata_dev.tsv. */
  origin: "Wikijunior: Big Book of Fun Science Experiments (Wikibooks)",
  originUrl:
    "https://en.wikibooks.org/wiki/Wikijunior:Big_Book_of_Fun_Science_Experiments/How_to_make_a_needle_float,_and_how_to_make_it_sink",
  versions: [
    {
      code: "eng_Latn",
      lang: "en",
      name: "English",
      script: "Latin script",
      text: "The steel needle floats on top of the water because of surface tension.",
    },
    {
      code: "spa_Latn",
      lang: "es",
      name: "Spanish",
      script: "Latin script",
      // cspell:disable-next-line
      text: "La tensión superficial provoca que la aguja permanezca flotando sobre el agua.",
    },
    {
      code: "hin_Deva",
      lang: "hi",
      name: "Hindi",
      script: "Devanagari script",
      // cspell:disable-next-line
      text: "सरफ़ेस टेंशन के कारण ही जल की सतह पर स्टील की सूई तैरती है.",
    },
    {
      code: "kor_Hang",
      lang: "ko",
      name: "Korean",
      script: "Hangul script",
      text: "철바늘은 표면 장력으로 인해 물 위에 떠 있다.",
    },
  ] satisfies PassageVersion[],
} as const;

export interface TokenTaxRow {
  code: string;
  lang: string;
  name: string;
  tokens: number;
  characters: number;
  bytes: number;
}

const utf8 = new TextEncoder();

/** Counts for one version. `tokens` must come from the real tokenizer's IDs. */
export function tokenTaxRow(version: PassageVersion, ids: readonly number[]): TokenTaxRow {
  return {
    code: version.code,
    lang: version.lang,
    name: version.name,
    tokens: ids.length,
    // Code points, so a character outside the BMP counts once.
    characters: Array.from(version.text).length,
    bytes: utf8.encode(version.text).length,
  };
}

/** Every version tied for the most tokens (so a tie is never hidden). */
export function mostTokens(rows: readonly TokenTaxRow[]): TokenTaxRow[] {
  const max = Math.max(...rows.map((row) => row.tokens));
  return rows.filter((row) => row.tokens === max);
}

/** "4.1×": how many times the English count, to one decimal place. */
export function timesEnglish(row: TokenTaxRow, english: TokenTaxRow): string {
  return `${(row.tokens / english.tokens).toFixed(1)}×`;
}
