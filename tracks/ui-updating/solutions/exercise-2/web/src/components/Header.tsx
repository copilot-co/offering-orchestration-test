interface HeaderProps {
  cartCount: number;
}

export function Header({ cartCount }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <h1 className="wordmark">GOAT</h1>
        <nav aria-label="Main" className="site-nav">
          <ul>
            <li>
              <a href="#phones">Phones</a>
            </li>
            <li>
              <a href="#checkout" className="cart-link">
                Cart<span className="visually-hidden">, {cartCount} items</span>
                {cartCount > 0 && <span aria-hidden="true"> {cartCount}</span>}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
