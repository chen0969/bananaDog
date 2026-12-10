export interface Dog {
  id?: string;
  bdid: number;
  bdname: string;
  bdemail: string;
  bdpic: string;
  bdlevel: number;
  bdalive: boolean;
  bdhealthy: boolean;
  bdpick: string;
  bdparent: string;
  bdage: number;
  visittime: number;
  bddeco?: Record<string, number>; // optional: old dogs don't have it yet
}