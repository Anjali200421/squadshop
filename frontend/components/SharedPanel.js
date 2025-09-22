import { useState } from 'react';
import Wishlist from './Wishlist';
import Cart from './Cart';

export default function SharedPanel({ wishlist, cart, onMoveToCart }) {
  const [activeTab, setActiveTab] = useState('wishlist');

  const tabStyle = (tabName) => ({
    padding: '10px 20px',
    border: 'none',
    cursor: 'pointer',
    backgroundColor: activeTab === tabName ? '#e0e0e0' : '#f9f9f9',
    borderBottom: activeTab === tabName ? '2px solid blue' : '2px solid transparent',
    fontSize: '16px',
    fontWeight: 'bold',
  });

  return (
    <div style={{ marginTop: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      {/* Tab Buttons */}
      <div style={{ display: 'flex', borderBottom: '1px solid #ccc' }}>
        <button onClick={() => setActiveTab('wishlist')} style={tabStyle('wishlist')}>
          Shared Wishlist ({wishlist.length})
        </button>
        <button onClick={() => setActiveTab('cart')} style={tabStyle('cart')}>
          Shared Cart ({cart.length})
        </button>
      </div>
      
      {/* Content Area */}
      <div style={{ padding: '20px', minHeight: '150px' }}>
        {activeTab === 'wishlist' ? (
          <Wishlist wishlistItems={wishlist} onMoveToCart={onMoveToCart} />
        ) : (
          <Cart cartItems={cart} />
        )}
      </div>
    </div>
  );
}