
-- Allow admins to fully manage user_roles (assign/revoke roles)
CREATE POLICY "user_roles_admin_all" ON public.user_roles
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Allow admin to view all profiles is already covered by profiles_self_select via has_role.
-- Ensure admin can list all users' bookings/orders - covered.

-- Notifications log admin insert (for future email logging)
CREATE POLICY "notifications_admin_write" ON public.notifications_log
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
