export interface InvoicePdfAccessInput {
  hasUser: boolean;
  emailVerified: boolean;
  invoiceFound: boolean;
  invoiceCustomerId: string | null | undefined;
  userId: string | null | undefined;
  isAdmin: boolean;
  invoiceStatus: string | null | undefined;
}

export type InvoicePdfAccessDecision =
  | { allowed: true; status: 200 }
  | { allowed: false; status: 401 | 403 | 404 | 409; message: string };

/**
 * Enforces owner-or-admin authorization and paid-status requirement for invoice receipt PDFs.
 */
export function evaluateInvoicePdfAccess(
  input: InvoicePdfAccessInput
): InvoicePdfAccessDecision {
  if (!input.hasUser || !input.userId) {
    return { allowed: false, status: 401, message: "Authentication required." };
  }

  if (!input.emailVerified) {
    return { allowed: false, status: 403, message: "Email verification required." };
  }

  if (!input.invoiceFound) {
    return { allowed: false, status: 404, message: "Paid receipt not found." };
  }

  if (input.invoiceCustomerId !== input.userId && !input.isAdmin) {
    return { allowed: false, status: 403, message: "Forbidden." };
  }

  if (input.invoiceStatus !== "paid") {
    return {
      allowed: false,
      status: 409,
      message: "Paid receipt is unavailable until payment is confirmed.",
    };
  }

  return { allowed: true, status: 200 };
}
