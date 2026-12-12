import { useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CandidateDetailModal } from './components/CandidateDetailModal';
import { CandidateGrid } from './components/CandidateGrid';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { VoteConfirmModal } from './components/VoteConfirmModal';
import { useElectionStore } from './store/useElectionStore';
import type { AppTab, Candidate, VoterMetadata } from './types/election';

export function App() {
  const {
    state,
    totalVotes,
    hasVoted,
    castVote,
    loadAdminData,
    updateCandidate,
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

  const handleConfirmVote = async (candidateId: number, meta: VoterMetadata) => {
    const result = await castVote(candidateId, meta);
    if (!result.error) {
      setConfirmCandidate(null);
    }
    return result;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6FAF7]">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} hasVoted={hasVoted} />

      <main className="flex-1">
        {activeTab === 'candidates' && (
          <>
            <HeroSection
              candidateCount={state.candidates.length}
              hasVoted={hasVoted}
              deviceToken={state.deviceToken}
              onExploreCandidates={handleExploreCandidates}
            />
            <CandidateGrid
              candidates={state.candidates}
              receipt={state.receipt}
              onInspect={setInspectCandidate}
              onVoteClick={setConfirmCandidate}
            />
          </>
        )}

        {activeTab === 'admin' && (
          <AdminPanel
            state={state}
            totalVotes={totalVotes}
            onUpdateCandidate={updateCandidate}
            onUpdatePin={updateAdminPin}
            onLoadAdminData={loadAdminData}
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
        deviceToken={state.deviceToken}
        onCancel={() => setConfirmCandidate(null)}
        onConfirm={handleConfirmVote}
      />
    </div>
  );
}

export default App;
