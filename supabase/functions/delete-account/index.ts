import { createClient } from "npm:@supabase/supabase-js@2.121.0";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  const token = req.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return new Response(null, { status: 401 });
  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const {
    data: { user },
    error,
  } = await admin.auth.getUser(token);
  if (error || !user || !user.email) return new Response(null, { status: 401 });
  const body = await req.json().catch(() => null);
  if (body?.confirmation !== user.email)
    return new Response(null, { status: 400 });
  const { error: storageError } = await admin.storage
    .from("avatars")
    .remove([user.id + ".webp"]);
  if (storageError) return new Response(null, { status: 500 });
  const revoked = await admin.auth.admin.signOut(token, "global");
  if (revoked.error) return new Response(null, { status: 500 });
  const removed = await admin.auth.admin.deleteUser(user.id);
  return Response.json(
    { deleted: !removed.error },
    { status: removed.error ? 500 : 200 },
  );
});
