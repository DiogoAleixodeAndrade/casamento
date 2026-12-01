import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const to = url.searchParams.get("to") ?? "/";
  const res = NextResponse.redirect(new URL(to.startsWith("/") ? to : "/", url.origin));
  if (url.searchParams.get("off")) {
    res.cookies.delete("dd_preview");
    return res;
  }
  if (!(await getAdmin())) return NextResponse.redirect(new URL("/admin/login", url.origin));
  res.cookies.set("dd_preview", "1", { httpOnly: true, sameSite: "lax", secure: url.protocol === "https:", path: "/", maxAge: 60 * 60 * 4 });
  return res;
}
