export default function PollMessage({ poll, myId, onVote, onEndPoll, onTieBreakerRequest }) { //
  const totalVotes = poll.options.reduce((sum, option) => sum + option.votes.length, 0); //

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

  return (
    <div>
      <strong>{poll.question}</strong>
      {poll.isEnded && <p style={{ fontWeight: 'bold', color: '#dc3545', fontSize: '0.9em' }}>Poll has ended</p>}
      
      <div style={{ marginTop: '10px' }}>
        {poll.options.map(option => { //
          const votePercentage = totalVotes > 0 ? (option.votes.length / totalVotes) * 100 : 0; //
          const hasVoted = option.votes.includes(myId); //
          
          return (
            <div key={option.id} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.9em' }}>
                <span>{option.text}</span>
                <span>{option.votes.length} votes</span>
              </div>
              <div style={{ background: '#e9ecef', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ width: `${votePercentage}%`, background: '#007bff', height: '8px', transition: 'width 0.3s' }}></div>
              </div>
              {!poll.isEnded && ( //
                <button onClick={() => onVote(poll.id, option.id)} disabled={hasVoted} style={{ marginTop: '5px', cursor: 'pointer' }}>
                  {hasVoted ? '✓ Voted' : 'Vote'}
                </button>
              )}
            </div>
          ); //
        })}
      </div>

      {isTied && (
          <div style={{ marginTop: '10px', borderTop: '1px dashed #ccc', paddingTop: '10px', textAlign: 'center' }}>
              <p style={{ margin: '0 0 10px 0', fontSize: '0.9em', fontWeight: 'bold' }}>It's a tie!</p>
              <button onClick={() => onTieBreakerRequest(poll.id)} style={{ background: '#3f51b5', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8em' }}>
                 🤖 Ask ShopMitra to Decide
              </button>
          </div>
      )}

      {poll.createdBy === myId && !poll.isEnded && ( //
          <button onClick={() => onEndPoll(poll.id)} style={{ marginTop: '10px', fontSize: '0.8em', background: '#dc3545', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px' }}>
              End Poll
          </button>
      )}
    </div>
  ); //
}