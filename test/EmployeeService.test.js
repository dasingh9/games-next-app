import { expect } from 'chai';
import { describe, it, beforeEach, afterEach } from 'mocha';
import sinon from 'sinon';
import EmployeeService from '../src/lib/services/EmployeeService.js';
import EmployeeDao from '../src/lib/dao/EmployeeDao.js';

describe('EmployeeService', () => {
  let employeeService;
  let mockDao;
  let originalValidateCreate;
  let originalValidateUpdate;

  beforeEach(async () => {
    // Create a mock DAO
    mockDao = {
      create: sinon.stub(),
      findById: sinon.stub(),
      findAll: sinon.stub(),
      update: sinon.stub(),
      delete: sinon.stub()
    };

    // Import validators dynamically to stub them
    const EmployeeValidator = await import('../src/lib/validators/EmployeeValidator.js');
    originalValidateCreate = EmployeeValidator.validateCreate;
    originalValidateUpdate = EmployeeValidator.validateUpdate;

    // Create service instance with mock DAO
    employeeService = new EmployeeService(mockDao);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('create', () => {
    it('should create employee successfully with valid data', async () => {
      // Arrange
      const employeeData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        department: 'IT'
      };
      const expectedResult = { data: employeeData };

      mockDao.create.resolves(expectedResult);

      // Act
      const result = await employeeService.create(employeeData);

      // Assert
      expect(mockDao.create.calledOnceWith(employeeData)).to.be.true;
      expect(result).to.deep.equal(expectedResult);
    });

    it('should throw validation error for invalid data', async () => {
      // Arrange
      const invalidEmployeeData = {
        name: '', // Invalid: empty name
        email: 'invalid-email' // Invalid: bad email format
      };

      // Act & Assert
      try {
        await employeeService.create(invalidEmployeeData);
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ZodError');
        expect(mockDao.create.called).to.be.false; // DAO should not be called when validation fails
      }
    });

    it('should handle DAO errors during create', async () => {
      // Arrange
      const employeeData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
      };
      const daoError = new Error('Database error');

      mockDao.create.rejects(daoError);

      // Act & Assert
      try {
        await employeeService.create(employeeData);
        expect.fail('Should have thrown DAO error');
      } catch (error) {
        expect(mockDao.create.calledOnce).to.be.true;
      }
    });
  });

  describe('getById', () => {
    it('should return employee when found', async () => {
      // Arrange
      const employeeId = 1;
      const expectedEmployee = {
        empId: 1,
        name: 'John Doe',
        email: 'john.doe@example.com',
        jobTitleId: 1,
        deptId: 1
      };

      mockDao.findById.resolves(expectedEmployee);

      // Act
      const result = await employeeService.getById(employeeId);

      // Assert
      expect(mockDao.findById.calledOnceWith(employeeId)).to.be.true;
      expect(result).to.deep.equal(expectedEmployee);
    });

    it('should return null when employee not found', async () => {
      // Arrange
      const employeeId = 999;
      mockDao.findById.resolves(null);

      // Act
      const result = await employeeService.getById(employeeId);

      // Assert
      expect(mockDao.findById.calledOnceWith(employeeId)).to.be.true;
      expect(result).to.be.null;
    });

    it('should handle DAO errors', async () => {
      // Arrange
      const employeeId = 1;
      const daoError = new Error('Database connection failed');
      mockDao.findById.rejects(daoError);

      // Act & Assert
      try {
        await employeeService.getById(employeeId);
        expect.fail('Should have thrown DAO error');
      } catch (error) {
        expect(error).to.equal(daoError);
        expect(mockDao.findById.calledOnceWith(employeeId)).to.be.true;
      }
    });
  });

  describe('getAll', () => {
    it('should return all employees', async () => {
      // Arrange
      const expectedEmployees = [
        {
          empId: 1,
          name: 'John Doe',
          email: 'john.doe@example.com',
          jobTitle: 'Developer',
          deptName: 'IT'
        },
        {
          empId: 2,
          name: 'Jane Smith',
          email: 'jane.smith@example.com',
          jobTitle: 'Manager',
          deptName: 'HR'
        }
      ];

      mockDao.findAll.resolves(expectedEmployees);

      // Act
      const result = await employeeService.getAll();

      // Assert
      expect(mockDao.findAll.calledOnce).to.be.true;
      expect(result).to.deep.equal(expectedEmployees);
    });

    it('should return empty array when no employees found', async () => {
      // Arrange
      mockDao.findAll.resolves([]);

      // Act
      const result = await employeeService.getAll();

      // Assert
      expect(mockDao.findAll.calledOnce).to.be.true;
      expect(result).to.deep.equal([]);
    });

    it('should handle DAO errors', async () => {
      // Arrange
      const daoError = new Error('Database query failed');
      mockDao.findAll.rejects(daoError);

      // Act & Assert
      try {
        await employeeService.getAll();
        expect.fail('Should have thrown DAO error');
      } catch (error) {
        expect(error).to.equal(daoError);
        expect(mockDao.findAll.calledOnce).to.be.true;
      }
    });
  });

  describe('update', () => {
    it('should update employee successfully with valid data', async () => {
      // Arrange
      const employeeId = 1;
      const updateData = {
        name: 'John Updated',
        email: 'john.updated@example.com'
      };
      const expectedResult = {
        empId: 1,
        name: 'John Updated',
        email: 'john.updated@example.com',
        jobTitleId: 1,
        deptId: 1
      };

      mockDao.update.resolves(expectedResult);

      // Act
      const result = await employeeService.update(employeeId, updateData);

      // Assert
      expect(mockDao.update.calledOnceWith(employeeId, updateData)).to.be.true;
      expect(result).to.deep.equal(expectedResult);
    });

    it('should throw validation error for invalid update data', async () => {
      // Arrange
      const employeeId = 1;
      const invalidUpdateData = {
        email: 'invalid-email-format'
      };

      // Act & Assert
      try {
        await employeeService.update(employeeId, invalidUpdateData);
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ZodError');
        expect(mockDao.update.called).to.be.false; // DAO should not be called when validation fails
      }
    });

    it('should return null when no fields to update', async () => {
      // Arrange
      const employeeId = 1;
      const updateData = {};

      mockDao.update.resolves(null);

      // Act
      const result = await employeeService.update(employeeId, updateData);

      // Assert
      expect(mockDao.update.calledOnceWith(employeeId, updateData)).to.be.true;
      expect(result).to.be.null;
    });

    it('should handle DAO errors during update', async () => {
      // Arrange
      const employeeId = 1;
      const updateData = { name: 'John Updated' };
      const daoError = new Error('Update failed');

      mockDao.update.rejects(daoError);

      // Act & Assert
      try {
        await employeeService.update(employeeId, updateData);
        expect.fail('Should have thrown DAO error');
      } catch (error) {
        expect(error).to.equal(daoError);
        expect(mockDao.update.calledOnce).to.be.true;
      }
    });
  });

  describe('delete', () => {
    it('should delete employee successfully (soft delete)', async () => {
      // Arrange
      const employeeId = 1;
      const expectedResult = {
        empId: 1,
        name: 'John Doe',
        email: 'john.doe@example.com',
        isActive: 0
      };

      mockDao.delete.resolves(expectedResult);

      // Act
      const result = await employeeService.delete(employeeId);

      // Assert
      expect(mockDao.delete.calledOnceWith(employeeId)).to.be.true;
      expect(result).to.deep.equal(expectedResult);
    });

    it('should handle DAO errors during delete', async () => {
      // Arrange
      const employeeId = 1;
      const daoError = new Error('Delete operation failed');

      mockDao.delete.rejects(daoError);

      // Act & Assert
      try {
        await employeeService.delete(employeeId);
        expect.fail('Should have thrown DAO error');
      } catch (error) {
        expect(error).to.equal(daoError);
        expect(mockDao.delete.calledOnceWith(employeeId)).to.be.true;
      }
    });
  });

  describe('constructor', () => {
    it('should create instance with default DAO when no DAO provided', () => {
      // Arrange & Act
      const service = new EmployeeService();

      // Assert
      expect(service.dao).to.be.instanceOf(EmployeeDao);
    });

    it('should use provided DAO when passed to constructor', () => {
      // Arrange
      const customDao = { custom: true };

      // Act
      const service = new EmployeeService(customDao);

      // Assert
      expect(service.dao).to.equal(customDao);
    });
  });
});