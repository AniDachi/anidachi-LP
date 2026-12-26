import { createHash } from "node:crypto";
import { hasKreatliCrmBlobConfiguration } from "@/lib/private-integration-blob";
import { DuplicateSubmission } from "./private-integration-blob-jsonl";

export function readSubmissionKey(request: Request): string | null {
  const key = request.headers.get("Idempotency-Key");
  if (key === null) return null; // A page opened before the deployment.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) {
    throw new Error("Invalid submission key");
  }
  return key.toLowerCase();
}

type Submission = { submission_id?: string };
let localWrites = Promise.resolve();

// Only the first successful append should trigger a note and an email.
export async function storeFormSubmission<T extends object>(
  key: string | null,
  fields: T,
  listLocal: () => Promise<Submission[]>,
  append: (input: T & Submission) => Promise<unknown>,
): Promise<boolean> {
  if (key === null) {
    await append(fields);
    return true;
  }
  // Bind to the validated fields so editing an unacknowledged draft is safe.
  const id = createHash("sha256").update(JSON.stringify([key, fields])).digest("hex");
  const entry = { ...fields, submission_id: id };
  if (hasKreatliCrmBlobConfiguration()) {
    try {
      await append(entry);
      return true;
    } catch (error) {
      if (error instanceof DuplicateSubmission) return false;
      throw error;
    }
  }

  // The single-process local development store has no ETags.
  const write = localWrites.then(async () => {
    if ((await listLocal()).some((row) => row.submission_id === id)) return false;
    await append(entry);
    return true;
  });
  localWrites = write.then(() => {}, () => {});
  return write;
}
