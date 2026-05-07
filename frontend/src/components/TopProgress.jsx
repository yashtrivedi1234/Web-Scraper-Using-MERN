const TopProgress = ({ active }) => {
  if (!active) return null;
  return <div className="top-progress" aria-hidden="true" />;
};

export default TopProgress;
