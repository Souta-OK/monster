export default function Navbar({ collection }: any) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300">
            <img
                src={collection.image?.url}
                alt={collection.title}
                className="w-full h-40 object-cover rounded-lg mb-3"
            />
            <h2 className="text-base font-semibold text-slate-900">{collection.title}</h2>
        </div>
    );
}