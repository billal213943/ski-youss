export default function Loading() {
  return (
    <div className="container-shell py-12">
      <div className="skeleton h-5 w-28 rounded-full" />
      <div className="skeleton mt-5 h-14 max-w-2xl rounded-2xl" />
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => <div key={index}><div className="skeleton aspect-[4/5] rounded-[24px]" /><div className="skeleton mt-4 h-4 w-3/4 rounded-full" /><div className="skeleton mt-3 h-5 rounded-full" /></div>)}
      </div>
    </div>
  );
}
