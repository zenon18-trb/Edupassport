import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  EDUPASSPORT_RESPONSE_SCHEMA,
  EDUPASSPORT_SYSTEM_INSTRUCTION,
  parseAndValidateAnalysis,
  validateTransferInputs,
} from '@/lib/edupassport-schema';
import { SAMPLE_STUDENT_IMAGE_PATH } from '@/lib/board-presets';

export const runtime = 'nodejs';

interface AnalyzeRequestBody {
  studentName?: string;
  gradeAndSubject?: string;
  sourceBoard?: string;
  sourceSyllabus?: string;
  destinationBoard?: string;
  destinationSyllabus?: string;
  evidenceText?: string;
  imageDataUrl?: string | null;
  useSampleImage?: boolean;
}

function parseBase64DataUrl(dataUrl: string): {
  blockType: 'image' | 'document';
  mimeType: string;
  base64Data: string;
} {
  const match =
    /^data:((?:image\/(?:png|jpeg|jpg|webp|gif))|application\/pdf);base64,([A-Za-z0-9+/=]+)$/i.exec(
      dataUrl.trim()
    );
  if (!match) {
    throw new Error(
      'Unsupported file format. Please upload a PNG, JPG, WEBP image or PDF document.'
    );
  }
  const rawMime = match[1].toLowerCase();
  const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  return {
    blockType: normalizedMime === 'application/pdf' ? 'document' : 'image',
    mimeType: normalizedMime,
    base64Data: match[2],
  };
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return NextResponse.json(
        {
          error:
            'Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets.',
        },
        { status: 500 }
      );
    }

    const body = (await req.json()) as AnalyzeRequestBody;
    const studentName = (body.studentName ?? '').trim();
    const gradeAndSubject = (
      body.gradeAndSubject ?? 'Class 7 Mathematics'
    ).trim();
    const sourceBoard = (body.sourceBoard ?? '').trim();
    const sourceSyllabus = (body.sourceSyllabus ?? '').trim();
    const destinationBoard = (body.destinationBoard ?? '').trim();
    const destinationSyllabus = (body.destinationSyllabus ?? '').trim();
    const evidenceText = (body.evidenceText ?? '').trim();
    const hasEvidenceImage = Boolean(body.imageDataUrl || body.useSampleImage);

    const validationErrors = validateTransferInputs({
      sourceBoard,
      sourceSyllabus,
      destinationBoard,
      destinationSyllabus,
      evidenceText,
      hasEvidenceImage,
    });

    if (Object.keys(validationErrors).length > 0) {
      return NextResponse.json(
        {
          error: 'Please complete all required transfer packet inputs.',
          validationErrors,
        },
        { status: 400 }
      );
    }

    const inputParts: Array<
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'document'; mime_type: string; data: string }
      | { type: 'text'; text: string }
    > = [];

    if (body.imageDataUrl) {
      const { blockType, mimeType, base64Data } = parseBase64DataUrl(
        body.imageDataUrl
      );
      inputParts.push({
        type: blockType,
        mime_type: mimeType,
        data: base64Data,
      });
    } else if (body.useSampleImage) {
      const sampleFilePath = path.join(
        process.cwd(),
        'public',
        SAMPLE_STUDENT_IMAGE_PATH.replace(/^\/+/, '')
      );
      const imageBuffer = await readFile(sampleFilePath);
      inputParts.push({
        type: 'image',
        mime_type: 'image/png',
        data: imageBuffer.toString('base64'),
      });
    }

    const promptText = [
      `Student Reference: ${studentName || 'Transferring Student'}`,
      `Grade & Subject: ${gradeAndSubject}`,
      '',
      `1. Source Board Syllabus (${sourceBoard}):`,
      sourceSyllabus,
      '',
      `2. Destination Board Syllabus (${destinationBoard}):`,
      destinationSyllabus,
      '',
      '3. Student Evidence Notes / Context:',
      evidenceText ||
        'See attached student report card / math notebook document.',
      '',
      'Analyze the three inputs carefully following all EduPassport safety-by-design rules. Quote exact observations from the evidence image/text, map source topics to destination prerequisites, flag any missing/incomplete/ambiguous areas under needs_verification, and generate a prioritized bridge_priority plan with a 3-question diagnostic prerequisite quiz.',
    ].join('\n');

    inputParts.push({
      type: 'text',
      text: promptText,
    });

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: EDUPASSPORT_SYSTEM_INSTRUCTION,
      input: inputParts,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: EDUPASSPORT_RESPONSE_SCHEMA as unknown as Record<string, unknown>,
      },
      store: false,
    });

    const rawOutput = interaction.output_text ?? '';
    const analysis = parseAndValidateAnalysis(rawOutput);

    return NextResponse.json({
      analysis,
      rawJson: JSON.stringify(analysis, null, 2),
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to analyze transfer packet.';
    const status =
      typeof (err as { status?: unknown })?.status === 'number'
        ? ((err as { status: number }).status >= 400
            ? (err as { status: number }).status
            : 500)
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
