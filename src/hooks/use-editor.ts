import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Shows editing controls to the signed-in owner; the database decides what is allowed. */
export function useIsEditor() {
  const [isEditor, setIsEditor] = useState(false);
  useEffect(() => {
    let alive = true;
    async function check() {
      const { data } = await supabase.auth.getSession();
      if (!alive) return;
      if (!data.session) {
        setIsEditor(false);
        return;
      }
      const roles = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.session.user.id)
        .eq("role", "admin");
      if (alive) setIsEditor(Boolean(roles.data?.length));
    }
    void check();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => void check(), 0);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);
  return isEditor;
}
