"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.ngoRegistrationSchema = exports.volunteerRegistrationSchema = exports.loginSchema = exports.registerSchema = exports.validate = void 0;
const joi_1 = __importDefault(require("joi"));
const validate = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body);
        if (error) {
            const errorMessage = error.details.map(detail => detail.message).join(', ');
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
exports.validate = validate;
exports.registerSchema = joi_1.default.object({
    email: joi_1.default.string().email().required().messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
    }),
    password: joi_1.default.string().min(6).required().messages({
        'string.min': 'Password must be at least 6 characters long',
        'any.required': 'Password is required'
    }),
    role: joi_1.default.string().valid('ngo', 'volunteer').required().messages({
        'any.only': 'Role must be either ngo or volunteer',
        'any.required': 'Role is required'
    })
});
exports.loginSchema = joi_1.default.object({
    email: joi_1.default.string().email().required().messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
    }),
    password: joi_1.default.string().required().messages({
        'any.required': 'Password is required'
    })
});
exports.volunteerRegistrationSchema = joi_1.default.object({
    fullName: joi_1.default.string().max(100).required().messages({
        'string.max': 'Full name cannot exceed 100 characters',
        'any.required': 'Full name is required'
    }),
    age: joi_1.default.number().min(16).max(100).required().messages({
        'number.min': 'Age must be at least 16',
        'number.max': 'Age must be less than 100',
        'any.required': 'Age is required'
    }),
    phoneNumber: joi_1.default.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).required().messages({
        'string.pattern.base': 'Please enter a valid phone number',
        'any.required': 'Phone number is required'
    }),
    location: joi_1.default.string().required().messages({
        'any.required': 'Location is required'
    }),
    interestArea: joi_1.default.string().required().messages({
        'any.required': 'Interest area is required'
    })
});
exports.ngoRegistrationSchema = joi_1.default.object({
    organisationName: joi_1.default.string().max(200).required().messages({
        'string.max': 'Organisation name cannot exceed 200 characters',
        'any.required': 'Organisation name is required'
    }),
    location: joi_1.default.string().required().messages({
        'any.required': 'Location is required'
    }),
    description: joi_1.default.string().max(1000).required().messages({
        'string.max': 'Description cannot exceed 1000 characters',
        'any.required': 'Description is required'
    }),
    contactPersonName: joi_1.default.string().max(100).required().messages({
        'string.max': 'Contact person name cannot exceed 100 characters',
        'any.required': 'Contact person name is required'
    }),
    phoneNumber: joi_1.default.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).required().messages({
        'string.pattern.base': 'Please enter a valid phone number',
        'any.required': 'Phone number is required'
    }),
    website: joi_1.default.string().uri().optional().messages({
        'string.uri': 'Please enter a valid website URL'
    })
});
exports.forgotPasswordSchema = joi_1.default.object({
    email: joi_1.default.string().email().required().messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
    })
});
exports.resetPasswordSchema = joi_1.default.object({
    token: joi_1.default.string().required().messages({
        'any.required': 'Reset token is required'
    }),
    password: joi_1.default.string().min(6).required().messages({
        'string.min': 'Password must be at least 6 characters long',
        'any.required': 'Password is required'
    })
});
//# sourceMappingURL=validation.js.map