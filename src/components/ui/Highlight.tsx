/** Paragraph whose words light up with scroll (driven by motion/reveal.ts); `keys` turn accent. */
export default function Highlight({
  text,
  keys,
  className,
}: {
  text: string;
  keys: string[];
  className: string;
}) {
  return (
    <p data-hl className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} data-hw data-k={keys.includes(w.replace(/[.,]/g, "")) ? "1" : "0"}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}
