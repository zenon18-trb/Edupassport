import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePassportMetrics,
  parseAndValidateAnalysis,
  stripMarkdownCodeFence,
  validateTransferInputs,
} from './edupassport-schema';
import { SAMPLE_REFERENCE_ANALYSIS } from './board-presets';

test('stripMarkdownCodeFence removes json code fences cleanly', () => {
  const fenced = '```json\n{"a": 1}\n```';
  assert.equal(stripMarkdownCodeFence(fenced), '{"a": 1}');
  assert.equal(stripMarkdownCodeFence('  {"a": 1}  '), '{"a": 1}');
});

test('parseAndValidateAnalysis accepts valid EduPassport JSON', () => {
  const raw = JSON.stringify(SAMPLE_REFERENCE_ANALYSIS);
  const parsed = parseAndValidateAnalysis(raw);
  assert.equal(parsed.source_board, SAMPLE_REFERENCE_ANALYSIS.source_board);
  assert.equal(parsed.evidence_found.length, 4);
  assert.equal(parsed.needs_verification.length, 4);
  assert.equal(parsed.bridge_priority.diagnostic_quiz.length, 3);
});

test('parseAndValidateAnalysis rejects malformed or incomplete JSON', () => {
  assert.throws(() => parseAndValidateAnalysis('not json'), /not valid JSON/);
  assert.throws(
    () =>
      parseAndValidateAnalysis(
        JSON.stringify({ student_summary: 'Only summary' })
      ),
    /Missing required field/
  );
  assert.throws(
    () =>
      parseAndValidateAnalysis(
        JSON.stringify({
          ...SAMPLE_REFERENCE_ANALYSIS,
          evidence_found: [
            { topic: 'Fractions', proof_quote: 'ok', confidence: 'Low' },
          ],
        })
      ),
    /invalid fields/
  );
});

test('validateTransferInputs catches empty required fields', () => {
  const errors = validateTransferInputs({
    sourceBoard: '',
    sourceSyllabus: 'short',
    destinationBoard: '  ',
    destinationSyllabus: '',
    evidenceText: '',
    hasEvidenceImage: false,
  });

  assert.ok(errors.sourceBoard);
  assert.ok(errors.sourceSyllabus);
  assert.ok(errors.destinationBoard);
  assert.ok(errors.destinationSyllabus);
  assert.ok(errors.evidence);
});

test('validateTransferInputs allows image-only student evidence when syllabi are valid', () => {
  const errors = validateTransferInputs({
    sourceBoard: 'Bihar State Board',
    sourceSyllabus: 'Chapter 1: Integers, Chapter 2: Fractions and operations',
    destinationBoard: 'CBSE NCERT',
    destinationSyllabus: 'Chapter 1: Integers, Chapter 2: Fractions and Decimals',
    evidenceText: '',
    hasEvidenceImage: true,
  });

  assert.deepEqual(errors, {});
});

test('computePassportMetrics updates pending verification count as teacher verifies items', () => {
  const initial = computePassportMetrics(SAMPLE_REFERENCE_ANALYSIS, {});
  assert.equal(initial.verifiedEvidenceCount, 4);
  assert.equal(initial.totalFlags, 4);
  assert.equal(initial.pendingVerificationCount, 4);
  assert.equal(initial.quizCount, 3);

  const afterTwoChecked = computePassportMetrics(SAMPLE_REFERENCE_ANALYSIS, {
    [SAMPLE_REFERENCE_ANALYSIS.needs_verification[0].topic]: true,
    [SAMPLE_REFERENCE_ANALYSIS.needs_verification[1].topic]: true,
  });
  assert.equal(afterTwoChecked.resolvedFlags, 2);
  assert.equal(afterTwoChecked.pendingVerificationCount, 2);
});
