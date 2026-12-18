import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getError } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPrice } from '../components/ProductCard.jsx';
import Typography from '@mui/material/Typography';

export default function Product() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const addToCart = async () => {
    if (!user) return navigate('/login');
    setAdding(true);
    setMessage('');
    setError('');
    try {
      await api.post('/cart/items', { productId: product._id, quantity });
      setMessage('Added to cart!');
    } catch (err) {
      if (err.response?.status === 401) return navigate('/login');
      setError(getError(err));
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <p className="py-20 text-center text-gray-500">Loading...</p>;
  if (!product) return <p className="py-20 text-center text-red-600">{error || 'Product not found'}</p>;

  const outOfStock = product.stock < 1;

  return (
    <div>
      {product.category && (
        <Link to={`/categories/${product.category._id}`} className="text-sm text-slate-600 hover:underline">
          ← Back to {product.category.name}
        </Link>
      )}
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full rounded-lg border object-cover" />
        ) : (
          <div className="flex h-72 items-center justify-center rounded-lg bg-gray-100 text-gray-400">No image</div>
        )}

        <div>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>{product.name}</Typography>
          <p className="mt-2 text-2xl font-semibold text-slate-600">{formatPrice(product.price)}</p>
          <p className="mt-4 text-gray-700">{product.description}</p>
          <p className={`mt-3 text-sm ${outOfStock ? 'text-red-500' : 'text-green-600'}`}>
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </p>

          {!outOfStock && (
            <div className="mt-6 flex items-center gap-3">
              <label className="text-sm">Qty</label>
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-20 rounded border px-2 py-1"
              />
              <button
                onClick={addToCart}
                disabled={adding}
                className="rounded bg-amber-600 px-5 py-2 text-white hover:bg-amber-900 disabled:opacity-50"
              >
                {adding ? 'Adding...' : 'Add to cart'}
              </button>
            </div>
          )}

          {message && (
            <p className="mt-4 text-green-600">
              {message}{' '}
              <Link to="/cart" className="underline">View cart</Link>
            </p>
          )}
          {error && <p className="mt-4 text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
