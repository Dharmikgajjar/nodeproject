import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getError } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPrice } from '../components/ProductCard.jsx';

export default function Cart() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleAuthError = (err) => {
    if (err.response?.status === 401) {
      logout();
      navigate('/login');
    } else {
      setError(getError(err));
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    api
      .get('/cart')
      .then((res) => setCart(res.data))
      .catch(handleAuthError)
      .finally(() => setLoading(false));
  
  }, []);

  const run = async (request) => {
    setError('');
    try {
      const { data } = await request();
      setCart(data);
    } catch (err) {
      handleAuthError(err);
    }
  };

  const updateQty = (item, qty) => {
    if (qty < 1) return;
    run(() => api.patch(`/cart/items/${item._id}`, { quantity: qty }));
  };
  const removeItem = (item) => run(() => api.delete(`/cart/items/${item._id}`));
  const clearCart = () => run(() => api.delete('/cart'));

  if (loading) return <p className="py-20 text-center text-gray-500">Loading...</p>;
  if (!cart) return <p className="py-20 text-center text-red-600">{error || 'Could not load cart'}</p>;

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Your cart</h1>
      {error && <p className="mb-4 rounded bg-red-50 p-3 text-red-600">{error}</p>}

      {cart.items.length === 0 ? (
        <p className="text-gray-500">
          Your cart is empty. <Link to="/" className="text-slate-600 underline">Continue shopping</Link>
        </p>
      ) : (
        <>
          <div className="divide-y rounded-lg border bg-white">
            {cart.items.map((item) => (
              <div key={item._id} className="flex flex-wrap items-center gap-4 p-4">
                {item.product.image ? (
                  <img src={item.product.image} alt={item.product.name} className="h-20 w-20 rounded object-cover" />
                ) : (
                  <div className="h-20 w-20 rounded bg-gray-100" />
                )}
                <div className="min-w-[150px] flex-1">
                  <Link to={`/products/${item.product._id}`} className="font-semibold hover:text-gray-600">
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-gray-500">{formatPrice(item.product.price)} each</p>
                </div>

                <div className="flex items-center gap-2">
                  <button onClick={() => updateQty(item, item.quantity - 1)} className="h-8 w-8 rounded border hover:bg-gray-100">−</button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <button onClick={() => updateQty(item, item.quantity + 1)} className="h-8 w-8 rounded border hover:bg-gray-100">+</button>
                </div>

                <p className="w-24 text-right font-semibold">{formatPrice(item.lineTotal)}</p>
                <button onClick={() => removeItem(item)} className="text-sm text-red-500 hover:underline">Remove</button>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <button onClick={clearCart} className="text-sm text-gray-600 underline">Clear cart</button>
            <div className="text-right">
              <p className="text-sm text-gray-500">{cart.itemCount} item(s)</p>
              <p className="text-2xl font-bold">Total: {formatPrice(cart.total)}</p>
              <button
                onClick={() => navigate('/')}
                className="mt-3 rounded bg-slate-700 px-5 py-2 text-white hover:bg-slate-800"
              >
                Checkout
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}