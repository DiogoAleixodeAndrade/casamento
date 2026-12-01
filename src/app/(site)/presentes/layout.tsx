import { CartProvider } from "@/components/store/cart";
import { CartButton, CartDrawer } from "@/components/store/CartDrawer";

export default function PresentesLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      {children}
      <CartButton />
      <CartDrawer />
    </CartProvider>
  );
}
