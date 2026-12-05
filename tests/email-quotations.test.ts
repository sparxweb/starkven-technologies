import assert from "node:assert/strict";
import test from "node:test";
import { calculateProjectEstimate } from "../src/config/configurator";
import { sendQuotationSubmissionEmails } from "../src/lib/email/quotations";

test("sendQuotationSubmissionEmails reports skipped_unconfigured when Resend env vars are missing", async () => {
  const prevKey = process.env.RESEND_API_KEY;
  const prevFrom = process.env.EMAIL_FROM;
  delete process.env.RESEND_API_KEY;
  delete process.env.EMAIL_FROM;

  try {
    const estimate = calculateProjectEstimate({
      packageId: "launch",
      requirementItems: [{ key: "addon-instagram-post", quantity: 3 }],
      adBudgetInr: 5000,
    });

    const out = await sendQuotationSubmissionEmails({
      quotationId: "q-uuid-1",
      customerId: "user-uuid-1",
      quoteRef: "SVQ-20261205-TEST01",
      submittedAtIso: "2026-12-05T14:00:00Z",
      fullName: "Ananya Rao",
      email: "ananya@gmail.com",
      businessName: "Rao Academy",
      phone: "+91 98765 43210",
      websiteUrl: "https://raoacademy.example",
      notes: "Need website + IG posts",
      estimate,
    });

    assert.equal(out.manager.recipient, "starkventech@gmail.com");
    assert.equal(out.manager.status, "skipped_unconfigured");
    assert.equal(out.client.recipient, "ananya@gmail.com");
    assert.equal(out.client.status, "skipped_unconfigured");
  } finally {
    if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
    if (prevFrom !== undefined) process.env.EMAIL_FROM = prevFrom;
  }
});

test("sendQuotationSubmissionEmails sends full saved quotation details to starkventech@gmail.com when configured", async () => {
  const prevKey = process.env.RESEND_API_KEY;
  const prevFrom = process.env.EMAIL_FROM;
  const prevMgr = process.env.MANAGER_NOTIFICATION_EMAIL;
  const prevFetch = globalThis.fetch;

  process.env.RESEND_API_KEY = "re_test_key_123";
  process.env.EMAIL_FROM = "STARKVEN Technologies <billing@starkventech.com>";
  process.env.MANAGER_NOTIFICATION_EMAIL = "starkventech@gmail.com";

  const sentBodies: Array<{ to: string[]; from: string; subject: string; html: string; text: string }> = [];
  const rpcCalls: Array<{ fn: string; args: Record<string, unknown> }> = [];

  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    const parsed = JSON.parse(String(init?.body || "{}"));
    sentBodies.push(parsed);
    return new Response(JSON.stringify({ id: `msg_${sentBodies.length}` }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;

  const mockSupabase = {
    rpc: async (fn: string, args: Record<string, unknown>) => {
      rpcCalls.push({ fn, args });
      return { data: "log-id", error: null };
    },
  };

  try {
    const estimate = calculateProjectEstimate({
      packageId: "launch",
      requirementItems: [{ key: "addon-instagram-post", quantity: 3 }],
      adBudgetInr: 5000,
    });

    const out = await sendQuotationSubmissionEmails(
      {
        quotationId: "q-uuid-1",
        customerId: "cust-uuid-999",
        quoteRef: "SVQ-20261205-TEST02",
        submittedAtIso: "2026-12-05T14:00:00Z",
        fullName: "Ananya Rao",
        email: "ananya@gmail.com",
        businessName: "Rao Academy",
        phone: "+91 98765 43210",
        websiteUrl: "https://raoacademy.example",
        notes: "Launch in 2 weeks",
        estimate,
        savedItems: [
          {
            service_name: "Additional Instagram Post",
            service_description: "Extra feed post creation and publishing",
            billing_type: "per_item",
            quantity: 3,
            unit_price_inr: 250,
            line_total_inr: 750,
          },
        ],
      },
      mockSupabase as never
    );

    assert.equal(out.manager.status, "sent");
    assert.equal(out.manager.providerMessageId, "msg_1");
    assert.equal(out.client.status, "sent");
    assert.equal(out.client.providerMessageId, "msg_2");

    const mgrMail = sentBodies.find((b) => b.to.includes("starkventech@gmail.com"));
    assert.ok(mgrMail);
    assert.equal(mgrMail.from, "STARKVEN Technologies <billing@starkventech.com>");
    assert.match(mgrMail.html, /SVQ-20261205-TEST02/);
    assert.match(mgrMail.html, /cust-uuid-999/);
    assert.match(mgrMail.html, /Ananya Rao/);
    assert.match(mgrMail.html, /ananya@gmail\.com/);
    assert.match(mgrMail.html, /Rao Academy/);
    assert.match(mgrMail.html, /Additional Instagram Post/);
    assert.match(mgrMail.html, /Extra feed post creation and publishing/);
    assert.match(mgrMail.html, /10,748/);
    assert.match(mgrMail.html, /6,999/);
    assert.match(mgrMail.html, /5,000/);
    assert.match(mgrMail.html, /Launch in 2 weeks/);
    assert.equal(rpcCalls.length, 2);
    assert.equal(rpcCalls[0].fn, "log_email_delivery_event");
  } finally {
    globalThis.fetch = prevFetch;
    if (prevKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevKey;
    if (prevFrom === undefined) delete process.env.EMAIL_FROM;
    else process.env.EMAIL_FROM = prevFrom;
    if (prevMgr === undefined) delete process.env.MANAGER_NOTIFICATION_EMAIL;
    else process.env.MANAGER_NOTIFICATION_EMAIL = prevMgr;
  }
});
