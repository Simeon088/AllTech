export default function Skeleton({ count = 4 }: { count?: number }) {
  return <div className="product-grid" role="status" aria-label="Зареждане на продукти">
    {Array.from({ length: count }, (_, i) => <div key={i} className="loading-card" aria-hidden="true"><div/><div/><div/></div>)}
  </div>
}
