export default function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="9" fill="#1F3D2B" />
        <path d="M7 25h7v-6h7v-6h6V8" fill="none" stroke="#C9A86A" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <span className="font-display text-lg font-semibold text-primary">Bill Slab Saver</span>
    </div>
  );
}
