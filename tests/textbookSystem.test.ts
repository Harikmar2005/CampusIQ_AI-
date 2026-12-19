import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  ALLOWED_TEXTBOOK_SECTIONS,
  TEXTBOOK_BOOKS,
  buildNumberedTheorySections,
  getBookChapterCountSummary,
  getHomeChapterInfo,
  getOrderedBookChapters,
  getPrevNextChapters,
  partitionQuestionsIntoExercises,
} from '../src/lib/textbookCatalog.ts';

describe('Textbook-Style Aptitude Learning System', () => {
  it('defines exactly 6 books with BOOK 01 Quantitative Aptitude as primary featured volume', () => {
    expect(TEXTBOOK_BOOKS).toHaveLength(6);
    expect(TEXTBOOK_BOOKS[0].bookNumber).toBe('BOOK 01');
    expect(TEXTBOOK_BOOKS[0].code).toBe('QUANTITATIVE_APTITUDE');
    expect(TEXTBOOK_BOOKS[0].primaryFeatured).toBe(true);
    expect(TEXTBOOK_BOOKS.map((b) => b.bookNumber)).toEqual([
      'BOOK 01',
      'BOOK 02',
      'BOOK 03',
      'BOOK 04',
      'BOOK 05',
      'BOOK 06',
    ]);
  });

  it('maps all 106 unique aptitude topics natively with zero duplicates', () => {
    const seenNative = new Set<string>();
    const duplicates: string[] = [];

    for (const book of TEXTBOOK_BOOKS) {
      for (const unit of book.units) {
        if (unit.isCrossReference) continue;
        for (const slug of unit.chapterSlugs) {
          if (seenNative.has(slug)) duplicates.push(slug);
          seenNative.add(slug);
        }
      }
    }

    expect(duplicates).toEqual([]);
    expect(seenNative.size).toBe(106);

    const quantSummary = getBookChapterCountSummary('QUANTITATIVE_APTITUDE');
    expect(quantSummary.nativeChapters).toBe(30);
    expect(quantSummary.crossRefChapters).toBe(6);
  });

  it('computes accurate prev/next chapter navigation and cross-reference lookups', () => {
    const allTopics = Array.from(
      new Set(TEXTBOOK_BOOKS.flatMap((b) => b.units.flatMap((u) => u.chapterSlugs))),
    ).map((slug, idx) => ({
      id: `topic-${idx + 1}`,
      slug,
      name: slug.split('--')[1] ?? slug,
    }));

    const orderedQuant = getOrderedBookChapters('QUANTITATIVE_APTITUDE', allTopics, {
      includeCrossReferences: false,
    });
    expect(orderedQuant).toHaveLength(30);
    expect(orderedQuant[0].chapterNumber).toBe(1);
    expect(orderedQuant[29].chapterNumber).toBe(30);

    const firstNav = getPrevNextChapters(
      'QUANTITATIVE_APTITUDE',
      orderedQuant[0].topic.id,
      allTopics,
    );
    expect(firstNav.prevChapter).toBeNull();
    expect(firstNav.nextChapter?.chapterNumber).toBe(2);

    const lastNav = getPrevNextChapters(
      'QUANTITATIVE_APTITUDE',
      orderedQuant[29].topic.id,
      allTopics,
    );
    expect(lastNav.nextChapter).toBeNull();
    expect(lastNav.prevChapter?.chapterNumber).toBe(29);

    // Cross-referenced DI chapter retains its canonical Book 04 home info
    const diInfo = getHomeChapterInfo('data-interpretation--tables');
    expect(diInfo?.bookCode).toBe('DATA_INTERPRETATION');
    expect(diInfo?.bookNumber).toBe('BOOK 04');
  });

  it('partitions questions into Exercises A/B/C/D deterministically', () => {
    const sample = [
      ...Array.from({ length: 10 }, (_, i) => ({
        id: `e-${i}`,
        difficulty: 'EASY',
      })),
      ...Array.from({ length: 10 }, (_, i) => ({
        id: `m-${i}`,
        difficulty: 'MEDIUM',
      })),
      ...Array.from({ length: 10 }, (_, i) => ({
        id: `h-${i}`,
        difficulty: 'HARD',
      })),
    ];

    const grouped = partitionQuestionsIntoExercises(sample);
    expect(grouped.A).toHaveLength(10);
    expect(grouped.B).toHaveLength(10);
    expect(grouped.C).toHaveLength(10);
    expect(grouped.D.length).toBeGreaterThanOrEqual(10);
    expect(grouped.D.length).toBeLessThanOrEqual(12);
    expect(new Set(grouped.D.map((q) => q.id)).size).toBe(grouped.D.length);
  });

  it('structures genuine theory text into numbered textbook sections', () => {
    const sections = buildNumberedTheorySections({
      chapterNumber: 3,
      introduction: 'Introduction paragraph.',
      subtopics: [{ title: 'BODMAS Rule', summary: 'Order of operations.' }],
      conceptExplanation: 'Rule paragraph one.\n\nMethod paragraph two.\n\nEdge case paragraph three.',
    });

    expect(sections.length).toBe(5);
    expect(sections.map((s) => s.sectionNumber)).toEqual(['3.1', '3.2', '3.3', '3.4', '3.5']);
    expect(ALLOWED_TEXTBOOK_SECTIONS).toContain('exercise-d');
    expect(ALLOWED_TEXTBOOK_SECTIONS).toContain('chapter-test');
  });

  it('enforces pre-submission security and 0-XP reveal-solution endpoint in aptitudeRoutes', () => {
    const src = readFileSync('src/server/routes/v1/aptitudeRoutes.ts', 'utf8');
    // Pre-submission GET route must not project numericAnswer
    const topicGetStart = src.indexOf("router.get('/topics/:topicId'");
    const topicGetEnd = src.indexOf("router.patch('/topics/:topicId/reading-position'");
    const topicGetBlock = src.slice(topicGetStart, topicGetEnd);
    expect(topicGetBlock).not.toContain('numericAnswer: questions.numericAnswer');
    expect(topicGetBlock).not.toContain('numericTolerance: questions.numericTolerance');
    expect(topicGetBlock).not.toContain('isCorrect: questionOptions.isCorrect');

    // Explicit reveal-solution route must return xpAwardedNow: 0
    expect(src).toContain("router.post('/questions/:questionId/reveal-solution'");
    expect(src).toContain('revealedWithoutAttempt: true');
    expect(src).toContain('xpAwardedNow: 0');
  });
});
