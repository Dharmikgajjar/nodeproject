import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getError } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';


export default function Category() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([api.get(`/categories/${id}`), api.get(`/products/category/${id}`)])
      .then(([c, p]) => {
        setCategory(c.data);
        setProducts(p.data);
      })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="py-20 text-center text-gray-500">Loading...</p>;
  if (error) return <p className="py-20 text-center text-red-600">{error}</p>;

  return (
    <div>
      <Link to="/" className="text-sm text-slate-600 hover:underline">← Back to home</Link>
      <h1 className="mt-2 text-3xl font-bold">{category.name}</h1>
      {category.description && <p className="mb-6 text-gray-600">{category.description}</p>}

      {products.length === 0 ? (
        <p className="mt-6 text-gray-500">No products in this category yet.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
