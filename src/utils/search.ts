import { MODULES } from '../data';
import { AI_CYBERSECURITY_MODULE } from '../data/aiCybersecurity';
import {
  COMPETENCIES,
  COMPETENCIES_DIFFERENTIATION,
  STAR_METHODOLOGY,
} from '../data/competencies';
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

  const searchableModules = [
    ...MODULES.map((mod) => ({ mod, isAiCyber: false })),
    { mod: AI_CYBERSECURITY_MODULE, isAiCyber: true },
  ];

  for (const { mod, isAiCyber } of searchableModules) {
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
            area: isAiCyber ? 'ai-cyber' : 'tech',
            targetType: isAiCyber ? 'ai-chapter' : 'chapter',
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

    if (mod.projects && mod.projects.length > 0) {
      for (const proj of mod.projects) {
        const projText = `${proj.title} ${proj.level} ${proj.problemStatement} ${proj.techStack.join(' ')} ${proj.deliverables.join(' ')} ${proj.starterBlueprint.title}`;
        const pNorm = normalizeText(projText);
        let pScore = 0;
        if (normalizeText(proj.title).includes(queryNorm)) {
          pScore += 105;
        } else if (pNorm.includes(queryNorm)) {
          pScore += 62;
        } else if (tokens.every((t) => pNorm.includes(t))) {
          pScore += 38;
        }
        if (pScore > 0) {
          scored.push({
            score: pScore,
            result: {
              area: isAiCyber ? 'ai-cyber' : 'tech',
              targetType: 'module-projects',
              moduleId: mod.id,
              moduleNumber: mod.number,
              moduleTitle: mod.shortTitle,
              chapterId: proj.id,
              chapterNumber: proj.level,
              chapterTitle: `Projeto (${proj.level}): ${proj.title}`,
              excerpt: proj.problemStatement,
              matchType: 'project',
            },
          });
        }
      }
    }

    if (mod.toolsGuide && mod.toolsGuide.tools.length > 0) {
      for (const tool of mod.toolsGuide.tools) {
        const toolBundle = [
          tool.name,
          tool.tagline,
          tool.category,
          tool.whatIsIt,
          ...tool.overviewParagraphs,
          ...tool.howItWorks.map((h) => `${h.title} ${h.role} ${h.details}`),
          ...tool.installAndUsageSteps.map((s) => `${s.title} ${s.whatIsIt} ${s.code.title} ${s.code.code}`),
          ...tool.defensiveCountermeasures.map((d) => `${d.title} ${d.description}`),
          ...(tool.localExamples ?? []).map((e) => `${e.title} ${e.whatIsIt} ${e.code.code}`),
        ].join(' ');
        const tNorm = normalizeText(toolBundle);
        let tScore = 0;
        if (normalizeText(tool.name).includes(queryNorm)) {
          tScore += 130;
        } else if (tNorm.includes(queryNorm)) {
          tScore += 75;
        } else if (tokens.every((t) => tNorm.includes(t))) {
          tScore += 42;
        }
        if (tScore > 0) {
          scored.push({
            score: tScore,
            result: {
              area: isAiCyber ? 'ai-cyber' : 'tech',
              targetType: 'module-tools',
              moduleId: mod.id,
              moduleNumber: mod.number,
              moduleTitle: mod.shortTitle,
              chapterId: tool.id,
              chapterNumber: 'TOOL',
              chapterTitle: `Ferramenta: ${tool.name} — ${tool.tagline}`,
              excerpt: tool.whatIsIt,
              matchType: 'tool',
            },
          });
        }
      }
    }
  }

  // Search Competencies (Area 2)
  for (const comp of COMPETENCIES) {
    let score = 0;
    let bestExcerpt = comp.officialDefinition;
    let matchedSectionId: string | undefined;
    let matchedSectionTitle: string | undefined;

    const compTitleNorm = normalizeText(comp.title);
    const defNorm = normalizeText(comp.officialDefinition);

    if (compTitleNorm.includes(queryNorm)) {
      score += 125;
    } else if (tokens.every((t) => compTitleNorm.includes(t))) {
      score += 95;
    }

    if (defNorm.includes(queryNorm)) {
      score += 75;
    }

    for (const block of comp.detailedInterpretation) {
      const bTitleNorm = normalizeText(block.title);
      if (bTitleNorm.includes(queryNorm) || tokens.every((t) => bTitleNorm.includes(t))) {
        score += 70;
        if (!matchedSectionId) {
          matchedSectionId = block.id;
          matchedSectionTitle = block.title;
          bestExcerpt = block.paragraphs[0] || comp.officialDefinition;
        }
      }
      for (const p of block.paragraphs) {
        const pNorm = normalizeText(p);
        if (pNorm.includes(queryNorm)) {
          score += 42;
          if (!matchedSectionId) {
            matchedSectionId = block.id;
            matchedSectionTitle = block.title;
            bestExcerpt = buildExcerpt(p, queryNorm);
          }
        }
      }
    }

    const compPool = [
      ...comp.framingAndContext,
      ...comp.behaviors.flatMap((b) => [
        b.title,
        b.officialText,
        ...b.detailedAnalysis,
        ...b.observableIndicators,
        b.publicAdminApplication,
      ]),
      ...comp.associatedKnowledge,
      ...comp.associatedAttitudes,
      ...comp.professionalExamples.flatMap((e) => [e.title, ...e.paragraphs]),
      ...comp.publicAdminExamples.flatMap((e) => [e.title, ...e.paragraphs]),
      ...comp.illustrativeSituations.flatMap((s) => [
        s.title,
        s.context,
        s.challenge,
        s.evidencedApproach,
      ]),
      ...comp.bestPractices,
      ...comp.pitfallsToAvoid,
      ...comp.keyTakeaways,
    ];

    for (const text of compPool) {
      const tNorm = normalizeText(text);
      if (tNorm.includes(queryNorm)) {
        score += 36;
        if (bestExcerpt === comp.officialDefinition) {
          bestExcerpt = buildExcerpt(text, queryNorm);
        }
      } else if (tokens.every((t) => tNorm.includes(t))) {
        score += 18;
        if (bestExcerpt === comp.officialDefinition) {
          bestExcerpt = buildExcerpt(text, tokens[0]);
        }
      }
    }

    if (score > 0) {
      scored.push({
        score,
        result: {
          area: 'competencies',
          targetType: 'competency',
          moduleId: 'competencias',
          moduleNumber: comp.number,
          moduleTitle: 'Entrevista de Avaliação de Competências',
          chapterId: comp.id,
          chapterNumber: comp.number,
          chapterTitle: comp.title,
          subtopicId: matchedSectionId,
          subtopicTitle: matchedSectionTitle,
          excerpt: bestExcerpt,
          matchType: 'competency',
        },
      });
    }
  }

  // Search STAR Methodology
  {
    let score = 0;
    let bestExcerpt = STAR_METHODOLOGY.subtitle;
    const starTitleNorm = normalizeText(STAR_METHODOLOGY.title);
    if (starTitleNorm.includes(queryNorm) || tokens.every((t) => starTitleNorm.includes(t))) {
      score += 115;
    }
    const starPool = [
      STAR_METHODOLOGY.subtitle,
      ...STAR_METHODOLOGY.introduction,
      ...STAR_METHODOLOGY.components.flatMap((c) => [
        `${c.letter} ${c.name} ${c.subtitle}`,
        c.purpose,
        ...c.guidingPrinciples,
      ]),
      ...STAR_METHODOLOGY.structuringGuidelines.flatMap((g) => [g.title, g.description]),
      ...STAR_METHODOLOGY.examples.flatMap((e) => [
        e.scenarioTitle,
        e.situation,
        e.task,
        e.action,
        e.result,
      ]),
    ];
    for (const text of starPool) {
      const tNorm = normalizeText(text);
      if (tNorm.includes(queryNorm)) {
        score += 35;
        if (bestExcerpt === STAR_METHODOLOGY.subtitle) {
          bestExcerpt = buildExcerpt(text, queryNorm);
        }
      } else if (tokens.every((t) => tNorm.includes(t))) {
        score += 18;
      }
    }
    if (score > 0) {
      scored.push({
        score,
        result: {
          area: 'competencies',
          targetType: 'competency-star',
          moduleId: 'competencias',
          moduleNumber: 'STAR',
          moduleTitle: 'Entrevista de Avaliação de Competências',
          chapterId: 'metodologia-star',
          chapterNumber: 'STAR',
          chapterTitle: STAR_METHODOLOGY.title,
          excerpt: bestExcerpt,
          matchType: 'methodology',
        },
      });
    }
  }

  // Search Differentiation
  {
    let score = 0;
    let bestExcerpt = COMPETENCIES_DIFFERENTIATION.subtitle;
    const diffTitleNorm = normalizeText(COMPETENCIES_DIFFERENTIATION.title);
    if (diffTitleNorm.includes(queryNorm) || tokens.every((t) => diffTitleNorm.includes(t))) {
      score += 110;
    }
    const diffPool = [
      COMPETENCIES_DIFFERENTIATION.subtitle,
      ...COMPETENCIES_DIFFERENTIATION.introduction,
      ...COMPETENCIES_DIFFERENTIATION.axes.flatMap((a) => [
        a.title,
        a.primaryFocus,
        a.coreAction,
        a.distinctionNote,
      ]),
      ...COMPETENCIES_DIFFERENTIATION.overlapScenarios.flatMap((s) => [
        s.scenarioTitle,
        s.description,
        ...s.perspectives.map((p) => `${p.competencyTitle}: ${p.analyticalAngle}`),
      ]),
    ];
    for (const text of diffPool) {
      const tNorm = normalizeText(text);
      if (tNorm.includes(queryNorm)) {
        score += 34;
        if (bestExcerpt === COMPETENCIES_DIFFERENTIATION.subtitle) {
          bestExcerpt = buildExcerpt(text, queryNorm);
        }
      } else if (tokens.every((t) => tNorm.includes(t))) {
        score += 16;
      }
    }
    if (score > 0) {
      scored.push({
        score,
        result: {
          area: 'competencies',
          targetType: 'competency-diff',
          moduleId: 'competencias',
          moduleNumber: 'COMP',
          moduleTitle: 'Entrevista de Avaliação de Competências',
          chapterId: 'diferenciacao',
          chapterNumber: 'COMP',
          chapterTitle: COMPETENCIES_DIFFERENTIATION.title,
          excerpt: bestExcerpt,
          matchType: 'methodology',
        },
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((item) => item.result);
}
