import { formatNaira } from "@/content/catalogue";

/** The usual price, crossed out next to a promo price. */
export function WasPrice({ was }: { was: number }) {
  return (
    <>
      {" "}
      <del className="was-price">
        <span className="sr-only">usually </span>
        {formatNaira(was)}
      </del>
    </>
  );
}
