/**
 * Error controlado: el middleware de errores lo convierte en JSON
 * con el código HTTP que trae en `status`.
 */
class AppError extends Error {
  /**
   * @param {string} message Mensaje que puede ver el cliente.
   * @param {number} [status=500] Código HTTP.
   * @param {{ campo?: string, detalles?: Record<string, string> }} [extras]
   */
  constructor(message, status = 500, extras = {}) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.campo = extras.campo;
    this.detalles = extras.detalles;
  }
}

module.exports = AppError;
