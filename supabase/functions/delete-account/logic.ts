// NEXUS — delete-account saf mantığı (Deno'ya özgü import YOK; vitest ile test edilir).
// index.ts yalnızca HTTP/Supabase istemci bağlamasını yapar; karar ve sıralama burada.

export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
};

export interface DeleteResult {
  status: number;
  body: Record<string, unknown>;
}

/**
 * Kimlikle tutulan kullanıcı tabloları; abonelik satırı e-posta ile tutulur.
 * V2 ilk sırada: namespace migration uygulanmadıysa hata legacy silmelerden önce döner.
 * Dağıtım sırası SQL migration önce, function ikinci; rollback'te önceki function önce.
 */
export const USER_TABLES = ["nexus_user_state_v2", "nexus_user_state", "nexus_devices"] as const;

/** `Authorization: Bearer …` biçimi var mı? (JWT'nin geçerliliğini Supabase doğrular.) */
export function hasBearer(authHeader: string | null | undefined): boolean {
  return (authHeader || "").startsWith("Bearer ");
}

export const UNAUTHORIZED: DeleteResult = { status: 401, body: { error: "unauthorized" } };

/** Doğrulanmış kullanıcı yoksa (hata veya boş) 401. */
export function isAuthenticated(
  user: { id?: string } | null | undefined,
  userErr: unknown,
): boolean {
  return !(userErr || !user);
}

/** Servis istemcisinin silme için kullanılan en küçük yüzeyi (testte bellek içi sahte ile doldurulur). */
export interface ServiceClient {
  from(table: string): {
    select(cols: string): {
      eq(
        col: string,
        val: string,
      ): {
        maybeSingle(): PromiseLike<{ data: unknown; error: { message: string } | null }>;
        limit(count: number): {
          maybeSingle(): PromiseLike<{ data: unknown; error: { message: string } | null }>;
        };
      };
    };
    delete(): { eq(col: string, val: string): PromiseLike<{ error: { message: string } | null }> };
  };
  auth: { admin: { deleteUser(id: string): PromiseLike<{ error: { message: string } | null }> } };
}

/** Yalnızca `userId` (doğrulanmış çağıranın kendi kimliği) için verileri ve hesabı siler. */
export async function deleteOwnAccount(
  service: ServiceClient,
  userId: string,
  email: string,
): Promise<DeleteResult> {
  const address = email.trim().toLowerCase();
  if (!address) return { status: 500, body: { error: "account_email_missing" } };

  // Bir evin yaratıcısını silmek FK cascade ile diğer üyelerin ortak evini de siler.
  // Önce evi silmesi veya sahipliği devretmesi gerekir.
  const { data: ownedHome, error: homeError } = await service
    .from("households")
    .select("id")
    .eq("created_by", userId)
    .limit(1)
    .maybeSingle();
  if (homeError) return { status: 500, body: { error: "household_check_failed" } };
  if (ownedHome) return { status: 409, body: { error: "owned_household" } };

  // Abonelik tablosunun anahtarı user_id değil, e-postadır.
  const { data: ent, error: lookupError } = await service
    .from("nexus_entitlements")
    .select("status, period_end")
    .eq("email", address)
    .maybeSingle();
  if (lookupError) return { status: 500, body: { error: "entitlement_lookup_failed" } };

  // Silme hatasında auth hesabını bırak; kullanıcı daha sonra yeniden deneyebilsin.
  for (const table of USER_TABLES) {
    const { error } = await service.from(table).delete().eq("user_id", userId);
    if (error) return { status: 500, body: { error: "user_data_delete_failed", table } };
  }
  const { error: entitlementError } = await service
    .from("nexus_entitlements")
    .delete()
    .eq("email", address);
  if (entitlementError) return { status: 500, body: { error: "entitlement_delete_failed" } };

  // 2) auth hesabı (admin API)
  const { error: delErr } = await service.auth.admin.deleteUser(userId);
  if (delErr) return { status: 500, body: { error: "delete_failed" } };

  return {
    status: 200,
    body: { ok: true, hadSubscription: !!ent && (ent as { status?: string }).status === "active" },
  };
}
