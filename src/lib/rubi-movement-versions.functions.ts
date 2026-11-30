import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {requireOwnerRole} from "./auth-guards.server";

const uuid=z.string().uuid();

export const listRubiMovementVersionsAdmin=createServerFn({method:"POST"})
 .middleware([requireOwnerRole])
 .validator((input:unknown)=>z.object({movementId:uuid}).parse(input))
 .handler(async({data})=>{
  const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
  const {data:rows,error}=await (supabaseAdmin as any)
   .from("rubi_movement_versions")
   .select("id,movement_id,revision,operation,snapshot,actor_user_id,captured_at")
   .eq("movement_id",data.movementId)
   .order("revision",{ascending:false})
   .order("captured_at",{ascending:false})
   .limit(50);
  if(error)throw error;
  return rows??[];
 });

export const listRubiMovementVariantVersionsAdmin=createServerFn({method:"POST"})
 .middleware([requireOwnerRole])
 .validator((input:unknown)=>z.object({variantId:uuid,movementId:uuid}).parse(input))
 .handler(async({data})=>{
  const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
  const {data:rows,error}=await (supabaseAdmin as any)
   .from("rubi_movement_variant_versions")
   .select("id,variant_id,movement_id,revision,operation,snapshot,actor_user_id,captured_at")
   .eq("variant_id",data.variantId)
   .eq("movement_id",data.movementId)
   .order("revision",{ascending:false})
   .order("captured_at",{ascending:false})
   .limit(50);
  if(error)throw error;
  return rows??[];
 });
