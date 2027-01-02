import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { BlobPreconditionFailedError } from "@vercel/blob";
import { createPrivateIntegrationBlobClient } from "../private-integration-blob";
import { appendPrivateBlobJsonlLine, DuplicateSubmission } from "./private-integration-blob-jsonl";
import { appendContactMessage, listContactMessages } from "./contact-messages";
import { storeFormSubmission } from "./form-submission";
import { handleContactPost } from "./contact-route";
import { handleFeatureRequestPost } from "./feature-request-route";
import { appendFeatureRequest, listFeatureRequests } from "./feature-requests";
import { readContacts } from "./store";

for (const form of ["contact", "feature-requests"]) {
  test(`${form} stores and notifies once per submission, preserving opt-outs`, async (t) => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "crm-retry-"));
    const before = process.env;
    process.env = { ...before, CRM_DATA_DIR: dir };
    delete process.env.VERCEL;
    delete process.env.KREATLI_CRM_BLOB_READ_WRITE_TOKEN;
    delete process.env.KREATLI_CRM_BLOB_STORE_ID;
    t.after(async () => {
      process.env = before;
      await fs.rm(dir, { recursive: true });
    });

    const email = "test@example.invalid";
    await fs.writeFile(path.join(dir, "contacts.json"), JSON.stringify([
      { id: "existing", email, segments: [], status: "dnc", notes: "preserve" },
    ]));
    let alerts = 0;
    const dependencies = {
      appendContactMessage, appendFeatureRequest,
      isGmailConfigured: () => true,
      readGmailTokens: async () => ({ refresh_token: "fixture" }),
      sendPlaintextEmail: async () => { alerts++; return {}; },
      getGmailRedirectUri: () => "https://example.invalid/callback",
      getSiteOrigin: () => "https://example.invalid",
      notifyEmails: "owner@example.invalid",
    };
    const contact = form === "contact";
    const post = contact ? handleContactPost : handleFeatureRequestPost;
    const list = contact ? listContactMessages : listFeatureRequests;
    const send = async (key?: string, text = "original") => {
      const request = new Request(`https://example.invalid/api/${form}`, {
        method: "POST",
        headers: key ? { "Idempotency-Key": key } : {},
        body: JSON.stringify({
          name: "Test", email, category: "other",
          ...(contact ? { subject: "Hello", message: text } : { title: "Hello", description: text }),
        }),
      });
      const response = await post(request, dependencies);
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true });
    };

    const key = randomUUID();
    await Promise.all([send(key), send(key)]);
    assert.equal((await list()).length, 1);
    assert.equal(alerts, 1);
    const contacts = await readContacts();
    assert.equal(contacts.length, 1);
    assert.equal(contacts[0].status, "dnc");
    assert.match(contacts[0].notes, /^preserve/);
    assert.equal(contacts[0].notes.match(/Captured:/g)?.length, 1);

    await send(randomUUID());
    await send(key, "edited");
    await send();
    assert.equal((await list()).length, 4);
    assert.equal(alerts, 4);
  });
}

test("a concurrent winner prevents another write on the fresh blob snapshot", async () => {
  const key = "a".repeat(64);
  const pathname = "kreatli-crm/contact-messages.jsonl";
  const incoming = JSON.stringify({ id: "retry", submission_id: key });
  const old = JSON.stringify({ id: "old", message: key }) + "\n";
  let archive = old;
  let writes = 0;
  const client = createPrivateIntegrationBlobClient({
    privateAuth: { token: "fixture" },
    sdk: {
      get: async () => ({
        statusCode: 200,
        stream: new Response(archive).body,
        blob: { pathname, etag: `"v${writes}"` },
      }),
      put: async (_path, body) => {
        writes++;
        assert.equal(body, old + incoming + "\n");
        archive = old + JSON.stringify({ id: "winner", submission_id: key }) + "\n";
        throw new BlobPreconditionFailedError();
      },
      del: async () => undefined,
    },
  });
  await assert.rejects(appendPrivateBlobJsonlLine(pathname, incoming, client.updateText), DuplicateSubmission);
  assert.equal(writes, 1);
});

test("the durable store acknowledges only committed duplicates and propagates failures", async (t) => {
  const before = process.env;
  process.env = { ...before, KREATLI_CRM_BLOB_STORE_ID: "fixture" };
  t.after(() => { process.env = before; });
  const list = async () => assert.fail("no separate read before the durable append");
  const save = (error: Error) => storeFormSubmission(randomUUID(), { title: "test" }, list, async () => {
    throw error;
  });
  assert.equal(await save(new DuplicateSubmission()), false);
  await assert.rejects(save(new Error("unavailable")), /unavailable/);
});

test("an invalid key cannot turn a retry into an unguarded submission", async () => {
  for (const post of [handleContactPost, handleFeatureRequestPost]) {
    const response = await post(new Request("https://example.invalid/", {
      method: "POST",
      headers: { "Idempotency-Key": "bad", "x-forwarded-for": "192.0.2.96" },
      body: JSON.stringify({
        name: "Test", email: "test@example.invalid", category: "other",
        subject: "Hello", message: "Test", title: "Hello", description: "Test",
      }),
    }));
    assert.equal(response.status, 400);
  }
});
