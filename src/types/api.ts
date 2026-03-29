/** Enveloppes de réponse API (à étendre par module). */
export type ApiErrorBody = {
  error: {
    code: string
    message: string
  }
}
