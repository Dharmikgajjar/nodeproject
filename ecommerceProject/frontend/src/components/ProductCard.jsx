import { Link } from 'react-router-dom';
import Typography from '@mui/material/Typography';

export const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-white">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-contain p-2"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gray-100 text-gray-400">
            No image
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
          {product.name}
        </Typography>
        {product.category?.name && (
          <Typography variant="caption" color="text.secondary">
            {product.category.name}
          </Typography>
        )}
        <div className="mt-auto flex items-center justify-between pt-2">
          <Typography variant="h6" component="span" sx={{ fontWeight: 700 }}>
            {formatPrice(product.price)}
          </Typography>
          {product.stock > 0 ? (
            <Typography variant="caption" sx={{ color: 'success.main' }}>
              In stock
            </Typography>
          ) : (
            <Typography variant="caption" sx={{ color: 'error.main' }}>
              Out of stock
            </Typography>
          )}
        </div>
      </div>
    </Link>
  );
}