import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      const errorMessage = error.details.map((detail: any) => detail.message).join(', ');
      /*const errorMessage = error.details.map(detail => detail.message).join(', ');*/
      const errorMessage = error.details.map((detail: Joi.ValidationErrorItem) => detail.message).join(', ');
      res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errorMessage
      });
      return;
    }
    
    next();
  };
};


export const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters long',
    'any.required': 'Password is required'
  }),
  role: Joi.string().valid('ngo', 'volunteer').required().messages({
    'any.only': 'Role must be either ngo or volunteer',
    'any.required': 'Role is required'
  })
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required'
  })
});

export const volunteerRegistrationSchema = Joi.object({
  fullName: Joi.string().max(100).required().messages({
    'string.max': 'Full name cannot exceed 100 characters',
    'any.required': 'Full name is required'
  }),
  age: Joi.number().min(16).max(100).required().messages({
    'number.min': 'Age must be at least 16',
    'number.max': 'Age must be less than 100',
    'any.required': 'Age is required'
  }),
  phoneNumber: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).required().messages({
    'string.pattern.base': 'Please enter a valid phone number',
    'any.required': 'Phone number is required'
  }),
  location: Joi.string().required().messages({
    'any.required': 'Location is required'
  }),
  interestArea: Joi.string().required().messages({
    'any.required': 'Interest area is required'
  })
});

export const ngoRegistrationSchema = Joi.object({
  organisationName: Joi.string().max(200).required().messages({
    'string.max': 'Organisation name cannot exceed 200 characters',
    'any.required': 'Organisation name is required'
  }),
  location: Joi.string().required().messages({
    'any.required': 'Location is required'
  }),
  description: Joi.string().max(1000).required().messages({
    'string.max': 'Description cannot exceed 1000 characters',
    'any.required': 'Description is required'
  }),
  contactPersonName: Joi.string().max(100).required().messages({
    'string.max': 'Contact person name cannot exceed 100 characters',
    'any.required': 'Contact person name is required'
  }),
  phoneNumber: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).required().messages({
    'string.pattern.base': 'Please enter a valid phone number',
    'any.required': 'Phone number is required'
  }),
  website: Joi.string().uri().optional().messages({
    'string.uri': 'Please enter a valid website URL'
  })
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  })
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string().required().messages({
    'any.required': 'Reset token is required'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters long',
    'any.required': 'Password is required'
  })
});
