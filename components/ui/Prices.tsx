/** Running text with each price kept in one piece, so a phone never breaks "₹55–72" after the dash. */
export function Prices({ text }: { text: string }) {
  return text.split(/(₹\d(?:[\d,.]*\d)?(?:–\d(?:[\d,.]*\d)?)?)/).map((s, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {s}
      </span>
    ) : (
      s
    ),
  );
}
