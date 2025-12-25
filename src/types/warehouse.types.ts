/**
 * Warehouse Type Definitions
 */

import { BaseEntity } from './common.types';

export interface Warehouse extends BaseEntity {
  code: string;
  name: string;
  city: string;
  address?: string;
  capacity?: number;
  contact_person?: string;
  contact_phone?: string;
  contact_email?: string;
  archived_at?: string;
}

export interface WarehouseCreate {
  code: string;
  name: string;
  city: string;
  address?: string;
  capacity?: number;
  contact_person?: string;
  contact_phone?: string;
  contact_email?: string;
}

export interface WarehouseUpdate {
  name?: string;
  city?: string;
  address?: string;
  capacity?: number;
  contact_person?: string;
  contact_phone?: string;
  contact_email?: string;
}

export interface WarehouseListParams {
  skip?: number;
  limit?: number;
  city?: string;
  include_inactive?: boolean;
}
