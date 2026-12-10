import type { MessageKey, MessageParams } from "@/i18n/translator";

/** Kullanıcıya gösterilebilecek iş kuralı hatası. message bir çeviri anahtarıdır. */
export class DomainError extends Error {
  constructor(
    message: MessageKey,
    public readonly params?: MessageParams,
  ) {
    super(message);
    this.name = "DomainError";
  }
}
