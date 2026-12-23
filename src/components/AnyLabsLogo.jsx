export function AnyLabsLogo({ size = 54, className = "" }) {
  return (
    <span
      className={`anylabs-logo ${className}`.trim()}
      aria-label="AnyLabs"
    >
      <img
        src="/AnyLabs_logo.png"
        alt="AnyLabs"
        width={size}
        height={size}
        className="anylabs-logo-mark"
      />
    </span>
  );
}
