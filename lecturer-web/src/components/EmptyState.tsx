interface EmptyStateProps {
  title: string;
  description?: string;
}

export default function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-[#d7d7d8] bg-[#fafafa] px-6 py-10 text-center">
      <h2 className="text-sm font-semibold text-black">{title}</h2>
      {description && <p className="mt-2 text-sm text-[#0009]">{description}</p>}
    </div>
  );
}
