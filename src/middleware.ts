import { withAuth } from "next-auth/middleware";

// Gerbang auth sisi middleware: melindungi seluruh rute konsol.
// Landing page ("/") sengaja publik — tombol "Masuk dengan Google"
// di landing yang menjadi pintu masuknya.
export default withAuth({
  pages: {
    signIn: "/",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/missions/:path*",
    "/agents/:path*",
    "/tools/:path*",
    "/reports/:path*",
    "/profile/:path*",
  ],
};
