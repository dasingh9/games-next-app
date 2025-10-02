import { expect } from 'chai';
import { describe, it } from 'mocha';
import { validateCreate, validateUpdate, employeeCreateSchema, employeeUpdateSchema } from '../src/lib/validators/EmployeeValidator.js';

describe('EmployeeValidator', () => {
  describe('employeeCreateSchema', () => {
    it('should validate valid employee creation data', () => {
      // Arrange
      const validData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        department: 'IT'
      };

      // Act & Assert
      expect(() => employeeCreateSchema.parse(validData)).to.not.throw();
    });

    it('should reject empty name', () => {
      // Arrange
      const invalidData = {
        name: '',
        email: 'john.doe@example.com'
      };

      // Act & Assert
      expect(() => employeeCreateSchema.parse(invalidData)).to.throw();
    });

    it('should reject invalid email format', () => {
      // Arrange
      const invalidData = {
        name: 'John Doe',
        email: 'invalid-email'
      };

      // Act & Assert
      expect(() => employeeCreateSchema.parse(invalidData)).to.throw();
    });

    it('should accept optional department', () => {
      // Arrange
      const validData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
      };

      // Act & Assert
      expect(() => employeeCreateSchema.parse(validData)).to.not.throw();
    });
  });

  describe('employeeUpdateSchema', () => {
    it('should validate valid employee update data', () => {
      // Arrange
      const validData = {
        name: 'John Updated',
        email: 'john.updated@example.com',
        department: 'HR',
        isActive: 1
      };

      // Act & Assert
      expect(() => employeeUpdateSchema.parse(validData)).to.not.throw();
    });

    it('should accept partial update data', () => {
      // Arrange
      const validData = {
        name: 'John Updated'
      };

      // Act & Assert
      expect(() => employeeUpdateSchema.parse(validData)).to.not.throw();
    });

    it('should accept empty update data', () => {
      // Arrange
      const validData = {};

      // Act & Assert
      expect(() => employeeUpdateSchema.parse(validData)).to.not.throw();
    });

    it('should reject invalid email format in update', () => {
      // Arrange
      const invalidData = {
        email: 'invalid-email'
      };

      // Act & Assert
      expect(() => employeeUpdateSchema.parse(invalidData)).to.throw();
    });

    it('should reject empty name in update', () => {
      // Arrange
      const invalidData = {
        name: ''
      };

      // Act & Assert
      expect(() => employeeUpdateSchema.parse(invalidData)).to.throw();
    });
  });

  describe('validateCreate function', () => {
    it('should return parsed data for valid input', () => {
      // Arrange
      const validData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        department: 'IT'
      };

      // Act
      const result = validateCreate(validData);

      // Assert
      expect(result).to.deep.equal(validData);
    });

    it('should throw error for invalid input', () => {
      // Arrange
      const invalidData = {
        name: '',
        email: 'invalid-email'
      };

      // Act & Assert
      expect(() => validateCreate(invalidData)).to.throw();
    });
  });

  describe('validateUpdate function', () => {
    it('should return parsed data for valid input', () => {
      // Arrange
      const validData = {
        name: 'John Updated',
        email: 'john.updated@example.com'
      };

      // Act
      const result = validateUpdate(validData);

      // Assert
      expect(result).to.deep.equal(validData);
    });

    it('should throw error for invalid input', () => {
      // Arrange
      const invalidData = {
        email: 'invalid-email'
      };

      // Act & Assert
      expect(() => validateUpdate(invalidData)).to.throw();
    });
  });
});