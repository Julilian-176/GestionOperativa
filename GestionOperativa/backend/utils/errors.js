const sendSafeError = (res, statusCode, message) => {
  res.status(statusCode).json({ error: message });
};

const getSafeErrorMessage = (statusCode, error) => {
  if (statusCode === 500) {
    return 'Error interno del servidor';
  }
  if (typeof error === 'string' && error.trim()) {
    return error;
  }
  if (error && typeof error.message === 'string' && error.message.trim()) {
    return error.message;
  }
  return 'Solicitud no válida';
};

module.exports = { sendSafeError, getSafeErrorMessage };
