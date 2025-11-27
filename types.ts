
export enum RiskLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW'
}

export type CollectionStatus = 'รอดำเนินการ' | 'อยู่ระหว่างติดตาม' | 'นัดชำระหนี้' | 'ชำระแล้ว';

export interface Debtor {
  id: string;
  ca: string;
  name: string;
  address: string;
  invoiceCount: number;
  amount: number;
  riskLevel: RiskLevel;
  status: CollectionStatus; // New field for tracking status
  note: string;             // New field for details
  lastUpdate?: string;      // Timestamp of last note
}

export interface DashboardStats {
  totalDebt: number;
  totalDebtors: number;
  criticalCount: number;
  averageDebt: number;
}
