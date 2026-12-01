// Recibe una función de validación (de la carpeta validators) y la aplica al body.
export function validate(validator) {
  return (req, res, next) => {
    const errors = validator(req.body || {});

    if (errors.length > 0) {
      return res.status(400).json({ message: 'Datos inválidos', errors });
    }

    next();
  };
}
