import { MODULES } from '../data';
import { SearchResult } from '../types/knowledge';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function buildExcerpt(text: string, queryNorm: string, maxLength = 175): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;

  const normalized = normalizeText(clean);
  const idx = normalized.indexOf(queryNorm);
  if (idx === -1) {
    return clean.slice(0, maxLength).trimEnd() + '…';
  }

  const start = Math.max(0, idx - 55);
  const end = Math.min(clean.length, start + maxLength);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return prefix + clean.slice(start, end).trim() + suffix;
}

export function searchKnowledge(rawQuery: string, limit = 30): SearchResult[] {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 2) return [];

  const queryNorm = normalizeText(trimmed);
  const tokens = queryNorm.split(/\s+/).filter((t) => t.length >= 2);
  if (tokens.length === 0) return [];

  interface ScoredResult {
    score: number;
    result: SearchResult;
  }

  const scored: ScoredResult[] = [];

  for (const mod of MODULES) {
    for (const ch of mod.chapters) {
      let score = 0;
      let matchType: SearchResult['matchType'] = 'content';
      let bestExcerpt = ch.subtitle;
      let matchedSubtopicId: string | undefined;
      let matchedSubtopicTitle: string | undefined;

      const titleNorm = normalizeText(ch.title);
      const subtitleNorm = normalizeText(ch.subtitle);
      const modTitleNorm = normalizeText(mod.title);

      if (titleNorm.includes(queryNorm)) {
        score += 120;
        matchType = 'chapter';
        bestExcerpt = ch.definition[0] || ch.subtitle;
      } else if (tokens.every((t) => titleNorm.includes(t))) {
        score += 90;
        matchType = 'chapter';
        bestExcerpt = ch.definition[0] || ch.subtitle;
      }

      if (subtitleNorm.includes(queryNorm)) {
        score += 65;
        if (score < 90) bestExcerpt = ch.subtitle;
      }

      if (modTitleNorm.includes(queryNorm)) {
        score += 35;
      }

      // Search subtopics
      for (const sub of ch.technicalDetails) {
        const subTitleNorm = normalizeText(sub.title);
        if (subTitleNorm.includes(queryNorm) || tokens.every((t) => subTitleNorm.includes(t))) {
          score += 75;
          if (matchType === 'content') {
            matchType = 'subtopic';
            matchedSubtopicId = sub.id;
            matchedSubtopicTitle = sub.title;
            bestExcerpt = sub.content[0] || ch.subtitle;
          }
        }
        for (const paragraph of sub.content) {
          const pNorm = normalizeText(paragraph);
          if (pNorm.includes(queryNorm)) {
            score += 45;
            if (!matchedSubtopicId) {
              matchedSubtopicId = sub.id;
              matchedSubtopicTitle = sub.title;
              bestExcerpt = buildExcerpt(paragraph, queryNorm);
            }
          }
        }
      }

      // Search definitions & theory & architecture
      const prosePool = [
        ...ch.definition,
        ...ch.theory,
        ...ch.architecture.description,
        ...ch.architecture.components.map((c) => `${c.name}: ${c.role} ${c.details}`),
        ...ch.bestPractices,
        ...ch.summary,
      ];

      for (const text of prosePool) {
        const tNorm = normalizeText(text);
        if (tNorm.includes(queryNorm)) {
          score += 35;
          if (bestExcerpt === ch.subtitle) {
            bestExcerpt = buildExcerpt(text, queryNorm);
          }
        } else if (tokens.every((t) => tNorm.includes(t))) {
          score += 18;
          if (bestExcerpt === ch.subtitle) {
            bestExcerpt = buildExcerpt(text, tokens[0]);
          }
        }
      }

      // Search code examples
      for (const ex of ch.codeExamples) {
        const codeBundle = `${ex.title} ${ex.explanation} ${ex.code}`;
        const cNorm = normalizeText(codeBundle);
        if (cNorm.includes(queryNorm)) {
          score += 28;
          if (matchType === 'content') {
            matchType = 'code';
          }
          if (bestExcerpt === ch.subtitle) {
            bestExcerpt = `${ex.title} — ${ex.explanation}`;
          }
        }
      }

      if (score > 0) {
        scored.push({
          score,
          result: {
            moduleId: mod.id,
            moduleNumber: mod.number,
            moduleTitle: mod.shortTitle,
            chapterId: ch.id,
            chapterNumber: ch.number,
            chapterTitle: ch.title,
            subtopicId: matchedSubtopicId,
            subtopicTitle: matchedSubtopicTitle,
            excerpt: bestExcerpt,
            matchType,
          },
        });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((item) => item.result);
}
