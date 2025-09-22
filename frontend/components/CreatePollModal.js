import { useState } from 'react';

export default function CreatePollModal({ wishlist, onCreatePoll, onClose }) {
  const [question, setQuestion] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);

  const handleItemToggle = (item) => {
    setSelectedItems((prev) =>
      prev.find(i => i.id === item.id)
        ? prev.filter(i => i.id !== item.id)
        : [...prev, item]
    );
  };

  const handleSubmit = () => {
    if (!question.trim() || selectedItems.length < 2) {
      alert('Please enter a question and select at least 2 items for the poll.');
      return;
    }
    onCreatePoll({ question, items: selectedItems });
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 200 }}>
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', width: '90%', maxWidth: '500px' }}>
        <h2>Create a New Poll</h2>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="What's the poll question?"
          style={{ width: '100%', padding: '10px', marginBottom: '15px', boxSizing: 'border-box' }}
        />
        <h4>Select items from wishlist:</h4>
        <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ccc', padding: '10px' }}>
          {wishlist.length > 0 ? wishlist.map(item => (
            <div key={item.id}>
              <input
                type="checkbox"
                id={`item-${item.id}`}
                checked={!!selectedItems.find(i => i.id === item.id)}
                onChange={() => handleItemToggle(item)}
              />
              <label htmlFor={`item-${item.id}`}>{item.name}</label>
            </div>
          )) : <p>Your wishlist is empty. Add items to create a poll.</p>}
        </div>
        <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ marginRight: '10px' }}>Cancel</button>
          <button onClick={handleSubmit} style={{ fontWeight: 'bold' }}>Create Poll</button>
        </div>
      </div>
    </div>
  );
}