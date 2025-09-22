export default function Cart({ cartItems }) {
    if (!cartItems || cartItems.length === 0) {
      return <p>The shared cart is empty.</p>;
    }
  
    return (
      <div>
        {cartItems.map((item) => (
          <div key={item.id} style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #eee', padding: '10px 0' }}>
            <div style={{ width: '50px', height: '50px', backgroundColor: '#f0f0f0', marginRight: '10px', flexShrink: 0 }}></div>
            <span>{item.name}</span>
          </div>
        ))}
      </div>
    );
  }