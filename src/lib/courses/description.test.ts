import test from "node:test";
import assert from "node:assert/strict";
import {
  extractCourseExcerpt,
  parseCourseDescription,
  parseInlineSegments,
} from "./description";

test("parseCourseDescription parses headings, bullet lists, ordered lists, and paragraphs", () => {
  const input = `
## Sa w ap aprann

- Kreye yon sit modèn
- Mete l sou entènèt fasilman

### Etap yo

1. Enstale zouti yo
2. Konstwi pwojè a

Yon paragraf klè pou fini ak **mo kle**.
`;

  const blocks = parseCourseDescription(input);
  assert.deepEqual(blocks, [
    { type: "heading", level: 2, text: "Sa w ap aprann" },
    {
      type: "bullet-list",
      items: ["Kreye yon sit modèn", "Mete l sou entènèt fasilman"],
    },
    { type: "heading", level: 3, text: "Etap yo" },
    {
      type: "ordered-list",
      items: ["Enstale zouti yo", "Konstwi pwojè a"],
    },
    {
      type: "paragraph",
      text: "Yon paragraf klè pou fini ak **mo kle**.",
    },
  ]);
});

test("parseInlineSegments splits bold spans cleanly", () => {
  assert.deepEqual(parseInlineSegments("Aprann **React** ak **Next.js** vit."), [
    { text: "Aprann ", bold: false },
    { text: "React", bold: true },
    { text: " ak ", bold: false },
    { text: "Next.js", bold: true },
    { text: " vit.", bold: false },
  ]);
  assert.deepEqual(parseInlineSegments("San gra"), [
    { text: "San gra", bold: false },
  ]);
});

test("extractCourseExcerpt prefers shortDescription and cleans markdown from fallback description", () => {
  assert.equal(
    extractCourseExcerpt("  Rezime kout  ", "## Tit\n- Pwen 1"),
    "Rezime kout"
  );

  assert.equal(
    extractCourseExcerpt("", "## Sa w ap aprann\n- **HTML** ak CSS\n1. Premye pwojè"),
    "Sa w ap aprann HTML ak CSS Premye pwojè"
  );

  const long = extractCourseExcerpt("", "A".repeat(200), 50);
  assert.equal(long.length, 50);
  assert.ok(long.endsWith("…"));
});
