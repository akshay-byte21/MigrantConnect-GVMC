const PlaceholderPage = ({ title }) => {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 font-display">{title}</h1>
      <div className="card p-6 bg-white flex items-center justify-center min-h-[300px]">
        <p className="text-gray-500 text-lg">This page is coming soon.</p>
      </div>
    </div>
  );
};

export default PlaceholderPage;
