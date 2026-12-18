import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getError } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import Typography from '@mui/material/Typography';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/products')])
      .then(([c, p]) => {
        setCategories(c.data);
        setProducts(p.data);
      })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="py-20 text-center text-gray-500">Loading...</p>;
  if (error) return <p className="py-20 text-center text-red-600">{error}</p>;

  return (
    <div className="space-y-10">
      <section>
        <Typography variant="h5" component="h2" sx={{ mb: 2, fontWeight: 700 }}>Shop by category</Typography>
        {categories.length === 0 ? (
          <p className="text-gray-500">No categories yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {categories.map((c) => (
  <Link
    key={c._id}
    to={`/categories/${c._id}`}
    className="overflow-hidden rounded-lg border bg-white text-center shadow-sm transition hover:border-amber-500 hover:shadow-md"
  >
    {c.image && (
      <img src={c.image} alt={c.name} className="aspect-[4/3] w-full object-contain object-center" />
    )}
    <div className="p-3 font-medium">{c.name}</div>
  </Link>
))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">All products</h2>
        {products.length === 0 ? (
          <p className="text-gray-500">No products yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
