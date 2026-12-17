/** Text helpers shared by the engine. Pure functions, no DOM. */

export const STOPWORDS = new Set(
  `a about above after again against all also am an and any are as at be because been before being below between both but by
  can could did do does doing down during each either etc few for from further had has have having he her here hers him his how
  i if in into is it its itself just let me more most my no nor not of off on once only or other our ours out over own per same
  she should so some such than that the their them then there these they this those through to too under until up upon us very
  via was we were what when where which while who whom why will with within without would you your yours e.g i.e`
    .split(/\s+/)
    .filter(Boolean),
);

/**
 * Words that show up in nearly every job post and say nothing about the role.
 * They are ignored when we pick "important keywords" out of a job description.
 */
export const JD_NOISE = new Set(
  `ability able across activities additional all applicant applicants apply applying benefits best bonus build building candidate
  candidates closely company competitive culture day degree demonstrated desired develop developing duties employer employment
  environment equal etc excellent experience experienced familiarity familiar fast-paced field full good great help high highly
  ideal ideally including job join key knowledge looking make must new nice offer opportunity opportunities paced part people plus
  position preferred proficiency proficient qualifications qualified related required requirements responsibilities responsible
  role salary skills solid strong successful support team teams time using well what who work working world year years you'll
  we're you're including within across based will strong understanding hands-on hands least minimum preferably equivalent
  ensure across various multiple other others new also get like want need needs within us our join better every fast
  week weekly daily currently pursuing earlier loves love talking small directly behind moves owns own curious through million
  day days things thing great clear help helps make makes using spot turn write pull run contribute participate partner
  improve maintain collaborate grad graduate`
    .split(/\s+/)
    .filter(Boolean),
);

/** Normalise unicode punctuation and whitespace so regexes behave. */
export function cleanText(input: string): string {
  return input
    .replace(/\r\n?/g, '\n')
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+/g, ' ');
}

/** Lowercased, punctuation-light version of the text used for matching. */
export function normalize(input: string): string {
  return cleanText(input)
    .toLowerCase()
    .replace(/[^a-z0-9+#./&\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Build a regex that matches `phrase` as a whole term: the characters on either
 * side must not be letters, digits, or the symbols that are part of tech names
 * (so "C" does not match inside "C++" and "Java" does not match "JavaScript").
 */
export function termRegex(phrase: string, flags = 'g'): RegExp {
  const body = escapeRegex(phrase).replace(/\\?\s+/g, '[\\s\\-]+');
  return new RegExp(`(?<![A-Za-z0-9+#&])${body}(?![A-Za-z0-9+#&]|\\.[A-Za-z0-9])`, flags);
}

export function countTerm(haystack: string, phrase: string, caseSensitive = false): number {
  const re = termRegex(caseSensitive ? phrase : phrase.toLowerCase(), caseSensitive ? 'g' : 'gi');
  return (haystack.match(re) ?? []).length;
}

/** Very small suffix stripper. Good enough to match "managed" with "manage". */
export function stem(word: string): string {
  let w = word.toLowerCase();
  if (w.length <= 4) return w;
  for (const suf of ['ational', 'ization', 'ations', 'ation', 'ments', 'ment', 'ness', 'ings', 'ing', 'ies', 'ied', 'ers', 'ed', 'es', 'er', 'ly', 's']) {
    if (w.endsWith(suf) && w.length - suf.length >= 3) {
      w = w.slice(0, -suf.length);
      if (suf === 'ies' || suf === 'ied') w += 'y';
      break;
    }
  }
  return w;
}

export function words(input: string): string[] {
  return normalize(input)
    .split(' ')
    .map((w) => w.replace(/^[./\-&]+|[./\-&]+$/g, ''))
    .filter(Boolean);
}

export function wordCount(input: string): number {
  return cleanText(input).split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

export function titleCase(s: string): string {
  return s.replace(/\b([a-z])/g, (m) => m.toUpperCase());
}
