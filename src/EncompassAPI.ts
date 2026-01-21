/**
 * Encompass API Client
 * 
 * API client for interacting with Encompass loan management system.
 * Extends BaseAPI from @ccm-engineering/test-automation-core
 */

import { BaseAPI, ApiResponse } from '@ccm-engineering/test-automation-core';

/**
 * Loan data structure from Encompass
 */
export interface EncompassLoan {
  id: string;
  loanNumber: string;
  borrowerName: string;
  borrowerEmail?: string;
  loanAmount: number;
  status: 'Pending' | 'Approved' | 'Denied' | 'InReview';
  loanType?: string;
  propertyAddress?: string;
  createdDate: string;
  lastModifiedDate: string;
}

/**
 * Loan search criteria
 */
export interface LoanSearchCriteria {
  status?: string;
  borrowerName?: string;
  loanNumber?: string;
  minAmount?: number;
  maxAmount?: number;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

/**
 * Loan search response
 */
export interface LoanSearchResponse {
  loans: EncompassLoan[];
  totalCount: number;
  limit: number;
  offset: number;
}

/**
 * Loan creation request
 */
export interface CreateLoanRequest {
  borrowerName: string;
  borrowerEmail: string;
  loanAmount: number;
  loanType?: string;
  propertyAddress?: string;
}

/**
 * Loan update request
 */
export interface UpdateLoanRequest {
  borrowerName?: string;
  borrowerEmail?: string;
  loanAmount?: number;
  status?: EncompassLoan['status'];
  loanType?: string;
  propertyAddress?: string;
}

/**
 * EncompassAPI
 * 
 * Main API client for Encompass loan management operations
 * 
 * @example
 * ```typescript
 * const api = new EncompassAPI();
 * await api.initializeWithAuth();
 * 
 * const loan = await api.getLoan('12345');
 * console.log(loan.data.loanNumber);
 * ```
 */
export class EncompassAPI extends BaseAPI {
  readonly serviceName = 'encompass-api';
  readonly apiVersion = 'v3';

  /**
   * Create a new EncompassAPI instance
   * @param baseURL - Optional base URL override (defaults to ENV or hardcoded URL)
   */
  constructor(baseURL?: string) {
    super(
      baseURL || 
      process.env.ENCOMPASS_API_URL || 
      'https://api.encompass.yourcompany.com'
    );
  }

  /**
   * Initialize the API with SSO authentication
   * Retrieves and caches auth token from Azure AD
   */
  async initializeWithAuth(): Promise<void> {
    this.logger?.info('Initializing Encompass API with authentication');

    const testUser = this.authManager.getDefaultTestUser();
    const token = await this.authManager.getApplicationToken(
      testUser, 
      'encompass-portal'  // App name from config/sso-applications.json
    );

    this.authToken = token;
    await this.initialize({ authRequired: false });

    this.logger?.pass('Encompass API initialized successfully');
  }

  /**
   * Get a loan by ID
   * @param loanId - The loan ID
   * @returns Loan data
   */
  async getLoan(loanId: string): Promise<ApiResponse<EncompassLoan>> {
    this.logger?.info(`Getting loan: ${loanId}`);
    
    return this.get<EncompassLoan>(`/api/v3/loans/${loanId}`, {
      expectStatus: 200
    });
  }

  /**
   * Search for loans by criteria
   * @param criteria - Search criteria
   * @returns Search results with loans and pagination
   */
  async searchLoans(
    criteria: LoanSearchCriteria
  ): Promise<ApiResponse<LoanSearchResponse>> {
    this.logger?.info('Searching loans', { criteria });

    return this.get<LoanSearchResponse>('/api/v3/loans/search', {
      params: criteria,
      expectStatus: 200
    });
  }

  /**
   * Create a new loan
   * @param loanData - Loan creation data
   * @returns Created loan data
   */
  async createLoan(
    loanData: CreateLoanRequest
  ): Promise<ApiResponse<EncompassLoan>> {
    this.logger?.info('Creating loan', { borrower: loanData.borrowerName });

    return this.post<EncompassLoan>('/api/v3/loans', {
      data: loanData,
      expectStatus: 201,
      retries: 2  // Auto-retry on failure
    });
  }

  /**
   * Update an existing loan
   * @param loanId - The loan ID
   * @param updates - Fields to update
   * @returns Updated loan data
   */
  async updateLoan(
    loanId: string,
    updates: UpdateLoanRequest
  ): Promise<ApiResponse<EncompassLoan>> {
    this.logger?.info(`Updating loan: ${loanId}`, { updates });

    return this.patch<EncompassLoan>(`/api/v3/loans/${loanId}`, {
      data: updates,
      expectStatus: 200
    });
  }

  /**
   * Delete a loan
   * @param loanId - The loan ID
   * @returns Empty response with 204 status
   */
  async deleteLoan(loanId: string): Promise<ApiResponse<void>> {
    this.logger?.warn(`Deleting loan: ${loanId}`);

    return this.delete<void>(`/api/v3/loans/${loanId}`, {
      expectStatus: 204
    });
  }

  /**
   * Get loan status
   * @param loanId - The loan ID
   * @returns Current loan status
   */
  async getLoanStatus(loanId: string): Promise<ApiResponse<{ status: string }>> {
    return this.get<{ status: string }>(`/api/v3/loans/${loanId}/status`, {
      expectStatus: 200
    });
  }

  /**
   * Update loan status
   * @param loanId - The loan ID
   * @param newStatus - New status value
   * @returns Updated loan data
   */
  async updateLoanStatus(
    loanId: string,
    newStatus: EncompassLoan['status']
  ): Promise<ApiResponse<EncompassLoan>> {
    this.logger?.info(`Updating loan status: ${loanId} -> ${newStatus}`);

    return this.patch<EncompassLoan>(`/api/v3/loans/${loanId}/status`, {
      data: { status: newStatus },
      expectStatus: 200
    });
  }
}
