export default function PollDisplay({ poll, myId, onSubmitVote, onEndPoll, onTieBreakerRequest }) {
  const totalVotes = poll.options.reduce((sum, option) => sum + option.votes.length, 0);

  // --- Tie Breaker Logic ---
  let isTied = false;
  if (totalVotes > 0 && !poll.isEnded) {
      let maxVotes = 0;
      poll.options.forEach(opt => {
          if (opt.votes.length > maxVotes) maxVotes = opt.votes.length;
      });
      const tiedOptions = poll.options.filter(opt => opt.votes.length === maxVotes);
      if (tiedOptions.length > 1 && maxVotes > 0) {
          isTied = true;
      }
  }
  // --- End Logic ---

  return (
    <div style={{ marginTop: '20px', border: '2px solid blue', borderRadius: '8px', padding: '20px', backgroundColor: '#f9fcff' }}>
      <h3>Poll: {poll.question}</h3>
      <p style={{ fontSize: '0.9em', color: '#555' }}>Created by: {poll.createdBy.substring(0, 10)}...</p>
      
      <div>
        {poll.options.map(option => {
          const votePercentage = totalVotes > 0 ? (option.votes.length / totalVotes) * 100 : 0;
          const hasVoted = option.votes.includes(myId);
          
          return (
            <div key={option.id} style={{ marginBottom: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <strong>{option.text}</strong>
                <span>{option.votes.length} votes</span>
              </div>
              <div style={{ background: '#e0e0e0', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ width: `${votePercentage}%`, background: hasVoted ? '#4caf50' : '#2196f3', height: '10px', transition: 'width 0.3s' }}></div>
              </div>
              {!poll.isEnded && (
                  <button onClick={() => onSubmitVote(option.id)} disabled={hasVoted} style={{ marginTop: '5px', cursor: 'pointer' }}>
                      {hasVoted ? '✓ Voted' : 'Vote'}
                  </button>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Tie Breaker Button */}
      {isTied && (
          <div style={{ marginTop: '15px', borderTop: '1px dashed #ccc', paddingTop: '15px', textAlign: 'center' }}>
              <p style={{ margin: '0 0 10px 0', fontWeight: 'bold' }}>It's a tie!</p>
              <button onClick={onTieBreakerRequest} style={{ background: '#3f51b5', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer' }}>
                 🤖 Ask ShopMitra to Decide
              </button>
          </div>
      )}

      {poll.createdBy === myId && !poll.isEnded && (
        <button onClick={onEndPoll} style={{ marginTop: '15px', background: 'red', color: 'white', border: 'none' }}>
          End Poll
        </button>
      )}
    </div>
  );
}


