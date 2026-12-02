/**
 * Zero-dependency Zod resolver for React Hook Form.
 * Compatible with both Zod 3 and Zod 4 across all browser environments,
 * completely immune to Vite dependency pre-bundling cache mismatches.
 */
export const zodResolver = (schema) => async (values) => {
  try {
    const result = await schema.safeParseAsync(values);
    if (result.success) {
      return {
        values: result.data,
        errors: {},
      };
    }

    const errors = {};
    const issues = result.error?.issues || result.error?.errors || [];

    for (const issue of issues) {
      const field = issue.path && issue.path.length > 0 ? issue.path.join('.') : 'root';
      if (!errors[field]) {
        errors[field] = {
          type: issue.code || 'validation',
          message: issue.message || 'Invalid value',
        };
      }
    }

    return {
      values: {},
      errors,
    };
  } catch (unexpectedError) {
    console.error('Zod resolver unexpected validation error:', unexpectedError);
    return {
      values: {},
      errors: {
        root: {
          type: 'validation',
          message: 'Validation failed. Please review your input.',
        },
      },
    };
  }
};

export default zodResolver;
