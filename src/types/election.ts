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
  voterName?: string;
  voterRt?: string;
}

export interface VoteReceipt {
  receiptCode: string;
  candidateId: number;
  candidateName: string;
  candidateOrderNumber: string;
  voterName?: string;
  voterRt?: string;
  votedAt: string;
}

export interface ElectionState {
  version: number;
  candidates: Candidate[];
  receipt: VoteReceipt | null;
  showLiveResultsToPublic: boolean;
  adminPin: string;
}

export type AppTab = 'candidates' | 'results' | 'admin';

export interface CandidateEditableFields {
  tagline: string;
  vision: string;
  missions: string[];
  programs: string[];
}
