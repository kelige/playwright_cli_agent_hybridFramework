import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import * as XLSX from "xlsx";
import { ApiSession } from "./apiClient";
import { RouteBuilders, Routes } from "../api/endpoints/routes";

/**
 * Student-request import helpers.
 *
 * The importer reads three columns from the first worksheet: `request_type`,
 * `identity_reference` and `script_code`. The identity pair must come from the
 * same row of the anonymisation catalogue, so this module reads the catalogue and
 * builds the workbook from it rather than inventing identifiers.
 */

/** One identity link from the anonymisation catalogue. */
export type IdentityLink = {
  identity_reference: string;
  script: string;
  stored?: boolean;
};

/** The three supported request types. */
export const REQUEST_TYPES = ["photocopy", "revaluation", "recounting"] as const;
export type RequestType = (typeof REQUEST_TYPES)[number];

/** Scratch directory for generated workbooks. */
const WORK_DIR = path.join(os.tmpdir(), "dvs-student-requests");

/**
 * Reads the anonymisation catalogue for the signed-in university.
 * @param session - Authenticated Admin (or Examination Controller) session
 * @returns The identity links, empty when the university has none
 */
export async function readIdentityLinks(session: ApiSession): Promise<IdentityLink[]> {
  const response = await session.get(Routes.ANONYMISATION_CATALOG);
  if (response.status() !== 200) {
    throw new Error(
      `anonymisation catalog: expected 200, got ${response.status()} - ${(await response.text()).slice(0, 300)}`,
    );
  }
  const body = (await response.json()) as { links?: IdentityLink[] };
  if (!Array.isArray(body.links)) {
    throw new Error("the anonymisation catalog response has no links array");
  }
  return body.links;
}

/** Rows of the three-column preview workbook. */
export type PreviewRow = {
  request_type: string;
  identity_reference: string;
  script_code: string;
};

/**
 * Writes one preview workbook and returns its path.
 *
 * Columns stay as text so identifiers keep their exact form; a numeric-looking
 * reference would otherwise be converted and would no longer match.
 * @param rows - Rows to write
 * @param label - Filename fragment, so separate tests do not overwrite each other
 * @returns Absolute path of the .xlsx file
 */
export function writePreviewWorkbook(rows: PreviewRow[], label = "import"): string {
  fs.mkdirSync(WORK_DIR, { recursive: true });

  const sheet = XLSX.utils.json_to_sheet(rows, {
    header: ["request_type", "identity_reference", "script_code"],
  });
  // Force every identifier cell to text.
  const range = XLSX.utils.decode_range(sheet["!ref"] ?? "A1");
  for (let row = range.s.r + 1; row <= range.e.r; row += 1) {
    for (const column of ["B", "C"]) {
      const cell = sheet[`${column}${row + 1}`];
      if (cell) cell.t = "s";
    }
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Requests");

  const file = path.join(WORK_DIR, `student-request-${label}-${Date.now()}.xlsx`);
  XLSX.writeFile(workbook, file);
  return file;
}

/**
 * Uploads a preview workbook.
 *
 * Sent as multipart with the field name `file`. The Content-Type header is left
 * to Playwright so the multipart boundary is generated correctly; setting
 * `application/json` here is the classic cause of a 422 on this endpoint.
 * @param session - Authenticated session
 * @param filePath - Workbook to upload
 */
export async function uploadPreview(session: ApiSession, filePath: string) {
  return session.uploadFile(Routes.PHASE4_REQUESTS_IMPORT, filePath, "file");
}

/** Reads a saved import batch back. */
export async function readImportBatch(session: ApiSession, batchId: string) {
  return session.get(RouteBuilders.phase4RequestImportBatch(batchId));
}

/** Deletes a generated workbook, so repeated runs do not fill the temp folder. */
export function cleanup(filePath: string): void {
  try {
    if (fs.existsSync(filePath)) fs.rmSync(filePath);
  } catch {
    // Cleanup is best effort.
  }
}
