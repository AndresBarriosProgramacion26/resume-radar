import type { AnalysisResult } from '../engine';

/** A Markdown version of the analysis, for copying or downloading. */
export function toMarkdown(r: AnalysisResult, jobTitle?: string): string {
  const lines: string[] = [];
  lines.push(`# Resume Radar report${jobTitle ? `: ${jobTitle}` : ''}`, '');
  lines.push(`**Match score: ${r.score}/100** (${r.verdict})`, '');
  lines.push('| Area | Score | Note |', '| --- | --- | --- |');
  for (const a of r.areas) lines.push(`| ${a.label} | ${a.score}/${a.max} | ${a.note} |`);
  const matched = r.skills.filter((s) => s.resumeCount > 0).map((s) => s.name);
  const missing = r.skills.filter((s) => s.resumeCount === 0).map((s) => (s.importance === 'preferred' ? `${s.name} (nice to have)` : s.name));
  lines.push('', `**Matched skills:** ${matched.join(', ') || 'none'}`);
  lines.push(`**Missing skills:** ${missing.join(', ') || 'none'}`, '');
  lines.push('## Fixes', '');
  r.suggestions.forEach((s, i) => {
    lines.push(`${i + 1}. **[${s.severity.toUpperCase()}] ${s.title}**. ${s.detail}`);
    for (const e of s.examples ?? []) lines.push(`   - ${e}`);
  });
  lines.push('', '_Made with Resume Radar, a free and open source tool that runs in your browser._');
  return lines.join('\n');
}
