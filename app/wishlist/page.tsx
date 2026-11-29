// 「/wishlist」行きたいリストのページ
import type { Metadata } from "next";
import { Wishlist } from "./wishlist";

export const metadata: Metadata = { title: "行きたいリスト" };

export default function WishlistPage() {
  return <Wishlist />;
}
