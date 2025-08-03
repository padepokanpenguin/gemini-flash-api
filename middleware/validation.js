/**
 * Middleware to validate required fields in request body
 * @param {Array} requiredFields - Array of required field names
 * @returns {Function} Express middleware function
 */
export const validateRequest = (requiredFields = []) => {
  return (req, res, next) => {
    const missingFields = [];
    
    for (const field of requiredFields) {
      if (!req.body[field] && req.body[field] !== 0 && req.body[field] !== false) {
        missingFields.push(field);
      }
    }
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        error: 'Missing required fields',
        missingFields: missingFields,
        received: Object.keys(req.body)
      });
    }
    
    next();
  };
};
