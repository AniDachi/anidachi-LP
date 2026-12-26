import {
  readKreatliCrmBlobText,
  updateKreatliCrmBlobText,
} from "@/lib/private-integration-blob";

export class DuplicateSubmission extends Error {}

function hasSubmission(text: string, id: string): boolean {
  for (const line of text.split("\n")) {
    if (!line.includes(id)) continue;
    try {
      if (JSON.parse(line)?.submission_id === id) return true;
    } catch {
      // Preserve malformed historical lines, just as the archive readers do.
    }
  }
  return false;
}

export async function appendPrivateBlobJsonlLine(
  blobPath: string,
  line: string,
  update = updateKreatliCrmBlobText,
): Promise<void> {
  const { submission_id } = JSON.parse(line);
  await update(blobPath, (current) => {
    const existing = current ?? "";
    // Recheck every fresh snapshot, including a retry after a concurrent write.
    if (submission_id && hasSubmission(existing, submission_id)) {
      throw new DuplicateSubmission();
    }
    return existing
      ? existing.endsWith("\n")
        ? `${existing}${line}\n`
        : `${existing}\n${line}\n`
      : `${line}\n`;
  });
}

export async function readPrivateBlobJsonlText(
  blobPath: string,
): Promise<string> {
  return (await readKreatliCrmBlobText(blobPath)) ?? "";
}
