import type { Product } from "../products";
import { ProductCard } from "./ProductCard";

interface PhoneListProps {
  products: Product[];
  onSelect: (name: string) => void;
}

export function PhoneList({ products, onSelect }: PhoneListProps) {
  return (
    <section id="phones" aria-labelledby="phones-heading">
      <h2 id="phones-heading" className="section-title">
        Phones
      </h2>
      <ul className="card-grid">
        {products.map((product) => (
          <ProductCard key={product.name} product={product} onSelect={onSelect} />
        ))}
      </ul>
    </section>
  );
}
