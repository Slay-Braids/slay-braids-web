import Link from "next/link";

/** 404: on brand, with a way back to the shop. */
export default function NotFound() {
  return (
    <div className="page page-narrow not-found">
      <p className="kicker">404</p>
      <h1 className="page-title">This page is not here.</h1>
      <p className="page-lead">The address may have changed. Everything we sell is in the shop.</p>
      <p>
        <Link href="/shop" className="btn btn-solid">
          Go to the shop
        </Link>
      </p>
    </div>
  );
}
