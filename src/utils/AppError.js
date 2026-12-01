// Error con código HTTP. Se lanza desde los services y lo responde el errorHandler.
export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}
