const SkeletonList = ({ count = 8 }) => (
  <ul className="skeleton-list" aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => (
      <li key={i} className="skeleton-story" />
    ))}
  </ul>
);

export default SkeletonList;
