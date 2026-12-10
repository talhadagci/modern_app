/** Kullanıcıya gösterilebilecek iş kuralı hatası. */
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainError";
  }
}
