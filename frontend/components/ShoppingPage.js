import React from 'react';

const ShoppingPage = React.forwardRef(({ onScroll, onAddToWishlist, products, isLoading }, ref) => {
  // NEW: A loading state to inform the user
  if (isLoading) {
    return (
      <div style={{ height: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '1px solid #ccc', marginTop: '20px' }}>
        <p style={{ fontSize: '18px', color: '#555' }}>🛍️ Fetching products for your theme...</p>
      </div>
    );
  }

  return (
    <div ref={ref} onScroll={onScroll} style={{ height: '60vh', overflowY: 'scroll', border: '1px solid #ccc', marginTop: '20px' }}>
      {products.map((product) => (
        <div key={product.id} style={{ padding: '20px', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center' }}>
          
          {/* MODIFIED: Display the actual product image */}
          <img 
            src={product.image} 
            alt={product.title} 
            style={{ width: '100px', height: '100px', objectFit: 'contain', marginRight: '20px', flexShrink: 0 }} 
          />

          <div>
            {/* MODIFIED: Display real product title and price */}
            <h3>{product.title}</h3>
            <p style={{ fontWeight: 'bold', color: '#333' }}>${product.price}</p>
            <p style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>
              {/* Truncate long descriptions */}
              {product.description.substring(0, 100)}...
            </p>
            
            {/* MODIFIED: Ensure the object sent to the wishlist has `id` and `name` properties */}
            <button onClick={() => onAddToWishlist({ id: product.id, name: product.title })}>
                Add to Wishlist
            </button>
          </div>
        </div>
      ))}
    </div>
  );
});

export default ShoppingPage;