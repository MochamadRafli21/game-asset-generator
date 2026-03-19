export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: ["/generate/:path*", "/history/:path*"],
};
