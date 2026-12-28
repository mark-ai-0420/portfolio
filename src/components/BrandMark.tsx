export default function BrandMark({
  className = "h-6 w-6 shrink-0",
}: {
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 640"
      className={className}
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M0 0H96L320 268L544 0H640V640H544V448H96V640H0ZM96 151V352H264ZM544 151L376 352H544Z"
      />
    </svg>
  );
}
