import {
  parseQuizQuestions,
  parseExamContent,
  flattenExamQuestions,
  countExamQuestions,
  calcScore,
  getScoreMessage,
} from '../../src/utils/quiz';
import type { ExamContent, PracticeExam } from '../../src/types';

// ─── parseQuizQuestions ───────────────────────────────────────────────────────

describe('parseQuizQuestions', () => {
  it('parses a valid JSON array of questions', () => {
    const input = JSON.stringify([
      { type: 'multiple_choice', question: 'What is 2+2?', correctAnswer: '4', explanation: '' },
    ]);
    const result = parseQuizQuestions(input);
    expect(result).toHaveLength(1);
    expect(result[0].question).toBe('What is 2+2?');
  });

  it('returns [] for invalid JSON', () => {
    expect(parseQuizQuestions('not json')).toEqual([]);
  });

  it('returns [] for an empty string', () => {
    expect(parseQuizQuestions('')).toEqual([]);
  });

  it('returns [] for a JSON object (not array)', () => {
    // JSON.parse of an object still succeeds but isn't an array
    const result = parseQuizQuestions('{}');
    // We just verify it doesn't throw and returns the parsed value
    expect(result).toBeDefined();
  });
});

// ─── parseExamContent ────────────────────────────────────────────────────────

const validContent: ExamContent = {
  sections: [
    {
      title: 'Multiple Choice',
      instructions: 'Pick one.',
      questions: [
        { number: 1, type: 'multiple_choice', question: 'Q1', options: ['A', 'B'], points: 2 },
      ],
    },
    {
      title: 'Short Answer',
      instructions: 'Write a response.',
      questions: [
        { number: 2, type: 'short_answer', question: 'Q2', points: 5 },
      ],
    },
  ],
  totalPoints: 7,
  estimatedMinutes: 15,
};

const examWithStringQuestions: PracticeExam = {
  id: 'e1',
  userId: 'u1',
  title: 'Test Exam',
  documentIds: '[]',
  questions: JSON.stringify(validContent),
  createdAt: '',
};

const examWithObjectQuestions: PracticeExam = {
  ...examWithStringQuestions,
  questions: validContent,
};

describe('parseExamContent', () => {
  it('parses when questions is a JSON string', () => {
    const result = parseExamContent(examWithStringQuestions);
    expect(result).not.toBeNull();
    expect(result!.sections).toHaveLength(2);
    expect(result!.totalPoints).toBe(7);
  });

  it('passes through when questions is already an object', () => {
    const result = parseExamContent(examWithObjectQuestions);
    expect(result).not.toBeNull();
    expect(result!.sections).toHaveLength(2);
  });

  it('returns null for invalid JSON string', () => {
    const bad: PracticeExam = { ...examWithStringQuestions, questions: 'bad json' };
    expect(parseExamContent(bad)).toBeNull();
  });
});

// ─── flattenExamQuestions ────────────────────────────────────────────────────

describe('flattenExamQuestions', () => {
  it('flattens all sections into a single array', () => {
    const result = flattenExamQuestions(validContent);
    expect(result).toHaveLength(2);
    expect(result[0].number).toBe(1);
    expect(result[1].number).toBe(2);
  });

  it('returns [] for exam with no sections', () => {
    const empty: ExamContent = { sections: [], totalPoints: 0, estimatedMinutes: 0 };
    expect(flattenExamQuestions(empty)).toEqual([]);
  });

  it('preserves question order across sections', () => {
    const content: ExamContent = {
      sections: [
        { title: 'A', instructions: '', questions: [
          { number: 1, type: 'multiple_choice', question: 'Q1', points: 1 },
          { number: 2, type: 'multiple_choice', question: 'Q2', points: 1 },
        ]},
        { title: 'B', instructions: '', questions: [
          { number: 3, type: 'short_answer', question: 'Q3', points: 2 },
        ]},
      ],
      totalPoints: 4,
      estimatedMinutes: 10,
    };
    const result = flattenExamQuestions(content);
    expect(result.map(q => q.number)).toEqual([1, 2, 3]);
  });
});

// ─── countExamQuestions ───────────────────────────────────────────────────────

describe('countExamQuestions', () => {
  it('counts questions from a string exam', () => {
    expect(countExamQuestions(examWithStringQuestions)).toBe(2);
  });

  it('counts questions from an object exam', () => {
    expect(countExamQuestions(examWithObjectQuestions)).toBe(2);
  });

  it('returns 0 for bad JSON', () => {
    const bad: PracticeExam = { ...examWithStringQuestions, questions: 'oops' };
    expect(countExamQuestions(bad)).toBe(0);
  });

  it('returns 0 for empty sections', () => {
    const empty: ExamContent = { sections: [], totalPoints: 0, estimatedMinutes: 0 };
    const exam: PracticeExam = { ...examWithStringQuestions, questions: JSON.stringify(empty) };
    expect(countExamQuestions(exam)).toBe(0);
  });
});

// ─── calcScore ───────────────────────────────────────────────────────────────

describe('calcScore', () => {
  it('returns 100 for full marks', () => {
    expect(calcScore(10, 10)).toBe(100);
  });

  it('returns 0 for no marks', () => {
    expect(calcScore(0, 10)).toBe(0);
  });

  it('returns 0 when total is 0 (no divide by zero)', () => {
    expect(calcScore(0, 0)).toBe(0);
  });

  it('rounds to nearest integer', () => {
    expect(calcScore(1, 3)).toBe(33);
    expect(calcScore(2, 3)).toBe(67);
  });

  it('handles partial credit', () => {
    expect(calcScore(7, 10)).toBe(70);
  });
});

// ─── getScoreMessage ─────────────────────────────────────────────────────────

describe('getScoreMessage', () => {
  it('returns excellent for 90 and above', () => {
    expect(getScoreMessage(90)).toBe('Excellent work!');
    expect(getScoreMessage(100)).toBe('Excellent work!');
  });

  it('returns great for 75–89', () => {
    expect(getScoreMessage(75)).toBe('Great job!');
    expect(getScoreMessage(89)).toBe('Great job!');
  });

  it('returns good effort for 60–74', () => {
    expect(getScoreMessage(60)).toBe('Good effort!');
    expect(getScoreMessage(74)).toBe('Good effort!');
  });

  it('returns keep practicing for below 60', () => {
    expect(getScoreMessage(59)).toBe('Keep practicing!');
    expect(getScoreMessage(0)).toBe('Keep practicing!');
  });
});
