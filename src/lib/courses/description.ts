export type DescriptionBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "bullet-list"; items: string[] }
  | { type: "ordered-list"; items: string[] }
  | { type: "paragraph"; text: string };

export interface InlineSegment {
  text: string;
  bold: boolean;
}

const HEADING_RE = /^(#{1,3})\s+(.+)$/;
const BULLET_RE = /^(?:[-*•])\s+(.+)$/;
const ORDERED_RE = /^\d+[.)]\s+(.+)$/;

export function parseCourseDescription(raw: string): DescriptionBlock[] {
  if (!raw || typeof raw !== "string") return [];

  const normalized = raw.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const lines = normalized.split("\n");
  const blocks: DescriptionBlock[] = [];
  let paragraphLines: string[] = [];
  let bulletItems: string[] = [];
  let orderedItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({ type: "paragraph", text: paragraphLines.join("\n") });
      paragraphLines = [];
    }
  };

  const flushBullets = () => {
    if (bulletItems.length > 0) {
      blocks.push({ type: "bullet-list", items: bulletItems });
      bulletItems = [];
    }
  };

  const flushOrdered = () => {
    if (orderedItems.length > 0) {
      blocks.push({ type: "ordered-list", items: orderedItems });
      orderedItems = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushBullets();
      flushOrdered();
      continue;
    }

    const headingMatch = HEADING_RE.exec(line);
    if (headingMatch) {
      flushParagraph();
      flushBullets();
      flushOrdered();
      const hashes = headingMatch[1].length;
      blocks.push({
        type: "heading",
        level: hashes === 3 ? 3 : 2,
        text: headingMatch[2].trim(),
      });
      continue;
    }

    const bulletMatch = BULLET_RE.exec(line);
    if (bulletMatch) {
      flushParagraph();
      flushOrdered();
      bulletItems.push(bulletMatch[1].trim());
      continue;
    }

    const orderedMatch = ORDERED_RE.exec(line);
    if (orderedMatch) {
      flushParagraph();
      flushBullets();
      orderedItems.push(orderedMatch[1].trim());
      continue;
    }

    flushBullets();
    flushOrdered();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushBullets();
  flushOrdered();

  return blocks;
}

export function parseInlineSegments(text: string): InlineSegment[] {
  if (!text) return [];
  const segments: InlineSegment[] = [];
  const regex = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), bold: false });
    }
    segments.push({ text: match[1], bold: true });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), bold: false });
  }

  return segments.length > 0 ? segments : [{ text, bold: false }];
}

export function extractCourseExcerpt(
  shortDescription: string | null | undefined,
  description: string | null | undefined,
  maxLength = 150
): string {
  const cleanShort = (shortDescription ?? "").trim();
  if (cleanShort) return cleanShort;

  const cleanDesc = (description ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) =>
      line
        .trim()
        .replace(/^#{1,3}\s+/, "")
        .replace(/^(?:[-*•]|\d+[.)])\s+/, "")
        .replace(/\*\*(.+?)\*\*/g, "$1")
    )
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanDesc) return "";
  if (cleanDesc.length <= maxLength) return cleanDesc;
  return `${cleanDesc.slice(0, maxLength - 1).trimEnd()}…`;
}
