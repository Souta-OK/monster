'use client';

export default function AboutPage() {
  return (
    <div className="bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-6">About</h1>
          <div className="prose prose-slate max-w-none">
            <p className="text-lg text-slate-700 mb-4">
              Welcome to our Shopify Store Management Application.
            </p>
            <p className="text-slate-600 mb-4">
              This application helps you manage your Shopify store products and collections efficiently. 
              You can browse products, view collections, and organize your store data with ease.
            </p>
            <h2 className="text-2xl font-semibold text-slate-900 mt-8 mb-4">Features</h2>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li>Browse and manage products from your Shopify store</li>
              <li>View and organize collections</li>
              <li>Select and track products across pages</li>
              <li>Switch between card and list view modes</li>
              <li>Pagination support for large datasets</li>
            </ul>
            <p className="text-slate-600">
              Connect your Shopify store URL to get started!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

