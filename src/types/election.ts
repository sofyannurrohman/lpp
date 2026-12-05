export interface Candidate {
  id: number;
  orderNumber: string;
  name: string;
  photoUrl: string;
  tagline: string;
  vision: string;
  missions: string[];
  programs: string[];
  votes: number;
}

export interface VoterMetadata {
  voterName: string;
  voterEmail: string;
  voterRt?: string;
}

export interface VoteReceipt {
  receiptCode: string;
  candidateId: number;
  candidateName: string;
  candidateOrderNumber: string;
  voterName: string;
  voterEmail: string;
  voterRt?: string;
  deviceToken: string;
  votedAt: string;
}

export interface VoterRecord {
  receiptCode: string;
  voterName: string;
  voterEmail: string;
  canonicalEmail: string;
  voterRt?: string;
  deviceToken: string;
  candidateId: number;
  candidateName: string;
  candidateOrderNumber: string;
  votedAt: string;
}

export interface ElectionState {
  version: number;
  deviceToken: string;
  candidates: Candidate[];
  receipt: VoteReceipt | null;
  voterRecords: VoterRecord[];
  showLiveResultsToPublic: boolean;
  adminPin: string;
}

export type AppTab = 'candidates' | 'admin';

export interface CandidateEditableFields {
  tagline: string;
  vision: string;
  missions: string[];
  programs: string[];
}
