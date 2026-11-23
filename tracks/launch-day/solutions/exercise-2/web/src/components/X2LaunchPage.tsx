import { useEffect, useState } from "react";
import { fetchX2Launch, formatCents, type X2Launch } from "../launch";

// Copy from docs/launch/x2-launch-brief.md. Change it there first.
export const X2_COPY = {
  headline: "GOAT X2",
  subhead: "Built for eSIM. Ready for 5G.",
  offer: "Launch offer: your first month of GOAT eSIM Unlimited is on us.",
  soldOut: "Sold out at every warehouse",
  limit: "Limit 2 per order during launch week.",
};

export function X2LaunchPage() {
  const [launch, setLaunch] = useState<X2Launch | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchX2Launch().then(setLaunch, (err: Error) => setError(err.message));
  }, []);

  if (error) return <p role="alert">{error}</p>;
  if (!launch) return <p aria-busy="true">Loading the GOAT X2</p>;

  return (
    <section aria-labelledby="x2-heading">
      <h2 id="x2-heading">{X2_COPY.headline}</h2>
      <p>{X2_COPY.subhead}</p>
      <ul>
        {launch.phones.map((phone) => (
          <li key={phone.sku}>
            <h3>
              {phone.name} {phone.storageGb}GB
            </h3>
            <p>{formatCents(phone.priceCents)}</p>
            <p>{phone.inStock > 0 ? `${phone.inStock} in stock` : X2_COPY.soldOut}</p>
          </li>
        ))}
      </ul>
      <p>
        Pair it with {launch.plan.name} for {formatCents(launch.plan.monthlyCents)}/mo.
      </p>
      <p>{X2_COPY.offer}</p>
      <p>{X2_COPY.limit}</p>
    </section>
  );
}
