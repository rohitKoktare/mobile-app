// Makes a staff login, or sets a new password for one. Owner only.
// The database decides what is allowed (20270101000100_staff.sql); this only does what SQL cannot.
import { withSupabase } from 'npm:@supabase/server@1';

type NewStaff = { id: string; name: string; phone: string; shopId: string };
type Request =
  | { action: 'add'; staff: NewStaff; password: string }
  | { action: 'password'; staffId: string; password: string };

/** A refusal the app has words for, as opposed to something that broke. */
class Refused extends Error {}

type Result<T> = { data: T; error: { code?: string; message: string } | null };

/** P0001 is what `raise exception` in our own database functions gives. */
function need<T>({ data, error }: Result<T>): T {
  if (!error) return data;
  if (error.code === 'P0001') throw new Refused(error.message);
  if (error.code === 'weak_password') throw new Refused('weak_password');
  throw new Error(`${error.code}: ${error.message}`);
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    const admin = ctx.supabaseAdmin;
    const by = ctx.userClaims?.id;
    try {
      const body = (await req.json().catch(() => null)) as Request | null;
      if (!by || !body) throw new Refused('bad_request');
      const { password } = body;
      // 72 bytes is where the login service stops reading a password.
      if (typeof password !== 'string' || password.length < 8 || new TextEncoder().encode(password).length > 72) {
        throw new Refused('weak_password');
      }

      const setPassword = async (userId: string) => {
        need(await admin.auth.admin.updateUserById(userId, { password }));
      };

      if (body.action === 'password') {
        await setPassword(need(await admin.rpc('staff_login', { p_by: by, p_staff: body.staffId })));
        return Response.json({ id: body.staffId });
      }
      if (body.action !== 'add') throw new Refused('bad_request');

      const check = async () =>
        need(await admin.rpc('check_new_staff', { p_by: by, p: body.staff })) as { login: string; userId: string | null };

      // A save that stopped halfway leaves a login linked to nobody. Finish it instead of refusing.
      let { login, userId } = await check();
      let made = false;
      if (!userId) {
        const created = await admin.auth.admin.createUser({ email: login, password, email_confirm: true });
        if (created.error?.code === 'email_exists') {
          userId = (await check()).userId;
        } else {
          userId = need(created).user!.id;
          made = true;
        }
      }
      const id = need(await admin.rpc('add_staff', { p_by: by, p_user: userId, p: body.staff }));
      // Only after linking, so nobody can set the password of a login that went to someone else.
      if (!made) await setPassword(userId!);
      return Response.json({ id });
    } catch (error) {
      if (error instanceof Refused) return Response.json({ message: error.message }, { status: 400 });
      console.error('staff:', error instanceof Error ? error.message : 'unknown');
      return Response.json({ message: 'not_saved' }, { status: 500 });
    }
  }),
};
