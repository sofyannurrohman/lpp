import { useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CandidateDetailModal } from './components/CandidateDetailModal';
import { CandidateGrid } from './components/CandidateGrid';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ResultsDashboard } from './components/ResultsDashboard';
import { VoteConfirmModal } from './components/VoteConfirmModal';
import { useElectionStore } from './store/useElectionStore';
import type { AppTab, Candidate, VoterMetadata } from './types/election';

export function App() {
  const {
    state,
    totalVotes,
    hasVoted,
    castVote,
    updateCandidate,
    togglePublicResults,
    updateAdminPin,
    resetVotesOnly,
    resetAllToSeed,
  } = useElectionStore();

  const [activeTab, setActiveTab] = useState<AppTab>('candidates');
  const [inspectCandidate, setInspectCandidate] = useState<Candidate | null>(null);
  const [confirmCandidate, setConfirmCandidate] = useState<Candidate | null>(null);

  const handleExploreCandidates = () => {
    setActiveTab('candidates');
    requestAnimationFrame(() => {
      document.getElementById('kandidat-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const handleConfirmVote = (candidateId: number, meta?: VoterMetadata) => {
    castVote(candidateId, meta);
    setConfirmCandidate(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6FAF7]">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} hasVoted={hasVoted} />

      <main className="flex-1">
        {activeTab === 'candidates' && (
          <>
            <HeroSection
              candidateCount={state.candidates.length}
              totalVotes={totalVotes}
              hasVoted={hasVoted}
              onExploreCandidates={handleExploreCandidates}
              onViewResults={() => setActiveTab('results')}
            />
            <CandidateGrid
              candidates={state.candidates}
              receipt={state.receipt}
              onInspect={setInspectCandidate}
              onVoteClick={setConfirmCandidate}
              onViewResults={() => setActiveTab('results')}
            />
          </>
        )}

        {activeTab === 'results' && (
          <ResultsDashboard
            candidates={state.candidates}
            totalVotes={totalVotes}
            receipt={state.receipt}
            showLiveResultsToPublic={state.showLiveResultsToPublic}
            onGoToVote={() => setActiveTab('candidates')}
          />
        )}

        {activeTab === 'admin' && (
          <AdminPanel
            state={state}
            onUpdateCandidate={updateCandidate}
            onTogglePublicResults={togglePublicResults}
            onUpdatePin={updateAdminPin}
            onResetVotesOnly={resetVotesOnly}
            onResetAllToSeed={resetAllToSeed}
          />
        )}
      </main>

      <Footer />

      <CandidateDetailModal
        candidate={inspectCandidate}
        hasVoted={hasVoted}
        isSelectedByUser={state.receipt?.candidateId === inspectCandidate?.id}
        onClose={() => setInspectCandidate(null)}
        onVoteClick={(cand) => setConfirmCandidate(cand)}
      />

      <VoteConfirmModal
        candidate={confirmCandidate}
        onCancel={() => setConfirmCandidate(null)}
        onConfirm={handleConfirmVote}
      />
    </div>
  );
}

export default App;
