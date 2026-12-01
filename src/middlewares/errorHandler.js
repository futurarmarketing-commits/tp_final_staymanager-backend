// Express reconoce un middleware de errores porque recibe 4 parámetros,
// por eso next tiene que estar aunque no se use.
export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message;

  if (err.type === 'entity.parse.failed') {
    message = 'El cuerpo de la solicitud no es un JSON válido';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'El ID enviado no es válido';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((error) => error.message).join('. ');
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'Ya existe un registro con esos datos';
  }

  if (statusCode === 500) {
    console.error(err);
    message = 'Error interno del servidor';
  }

  res.status(statusCode).json({ message });
}
