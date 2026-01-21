/**
 * Encompass API Clients
 * 
 * Shared API clients for Encompass services.
 * All clients extend BaseAPI from @ccm-engineering/test-automation-core
 */

// Export API clients
export { EncompassAPI } from './EncompassAPI';

// Export types
export type {
  EncompassLoan,
  LoanSearchCriteria,
  LoanSearchResponse,
  CreateLoanRequest,
  UpdateLoanRequest
} from './EncompassAPI';
