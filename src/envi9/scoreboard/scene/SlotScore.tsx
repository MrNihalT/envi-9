const STRIP = Array.from({ length: 30 }, (_, i) => i % 10);

/** The final score as slot-machine reels. Screen readers get the plain number; the reels are decorative. */
export function SlotScore({ value }: { value: number }) {
  const text = value.toLocaleString("en-IN");
  let reel = 0;
  return (
    <span className="go-slot">
      <span className="go-sr">{text}</span>
      <span className="go-slot-reels" aria-hidden="true">
        {[...text].map((char, i) =>
          /\d/.test(char) ? (
            <span className="go-reel" key={i} style={{ ["--d" as string]: char, ["--k" as string]: reel++ }}>
              <span className="go-reel-strip go-anim">
                {STRIP.map((digit, j) => (
                  <span key={j}>{digit}</span>
                ))}
              </span>
            </span>
          ) : (
            <span className="go-slot-sep" key={i}>
              {char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
