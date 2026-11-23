import { formatCents } from "../money";
import { features, inStock, type Product } from "../products";

interface ProductCardProps {
  product: Product;
  onSelect: (name: string) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const available = inStock(product);
  const [first] = product.options;
  const sizes = product.options.map((option) => `${option.storageGb} GB`).join(", ");
  const details = [sizes, ...features(first)].join(". ");
  const price = formatCents(first.priceCents);

  return (
    <li className={available ? "product-card" : "product-card is-out-of-stock"}>
      <div className="product-image" aria-hidden="true" />
      {!available && <span className="badge badge-stock">Out of stock</span>}
      <h3>{product.name}</h3>
      <p>{product.options.length > 1 ? `From ${price}` : price}</p>
      <p className="muted">{available ? details : "Not available"}</p>
      <button type="button" className="button button-secondary" onClick={() => onSelect(product.name)}>
        View<span className="visually-hidden"> {product.name}</span>
      </button>
    </li>
  );
}
