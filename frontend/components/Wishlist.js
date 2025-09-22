// pages/Wishlist.js
export default function Wishlist({ wishlistItems, onMoveToCart }) {
  if (!wishlistItems || wishlistItems.length === 0) {
    return <p>The shared wishlist is empty.</p>;
  }

  return (
    <div>
      {wishlistItems.map((item) => (
        <div key={item.id} style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #eee', padding: '10px 0' }}>
          <div style={{ width: '50px', height: '50px', backgroundColor: '#f0f0f0', marginRight: '10px', flexShrink: 0 }}></div>
          <span style={{ flex: 1 }}>{item.name}</span>
          
          {/* --- THIS IS THE FIX --- */}
          <button className="button" onClick={() => onMoveToCart(item)}>
            Move to Cart
          </button>
          
        </div>
      ))}
    </div>
  );
}

