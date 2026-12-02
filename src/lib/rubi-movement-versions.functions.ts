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


export const listRubiArchivedMovementsAdmin=createServerFn({method:"POST"})
 .middleware([requireOwnerRole])
 .validator((input:unknown)=>z.object({productId:uuid}).parse(input))
 .handler(async({data})=>{
  const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
  const {data:rows,error}=await (supabaseAdmin as any)
   .from("rubi_movements")
   .select("id,product_id,name,audience,status,revision,archived_at")
   .eq("product_id",data.productId)
   .not("archived_at","is",null)
   .order("archived_at",{ascending:false})
   .limit(50);
  if(error)throw error;
  const ids=(rows??[]).map((row:any)=>row.id);
  if(!ids.length)return [];
  const {data:versions,error:versionError}=await (supabaseAdmin as any)
   .from("rubi_movement_versions")
   .select("id,movement_id,revision,operation,captured_at")
   .in("movement_id",ids)
   .eq("operation","archive")
   .order("captured_at",{ascending:false});
  if(versionError)throw versionError;
  const latest=new Map<string,string>();
  for(const version of versions??[])if(!latest.has(version.movement_id))latest.set(version.movement_id,version.id);
  return (rows??[]).map((row:any)=>({...row,restoreVersionId:latest.get(row.id)??null}));
 });

export const restoreRubiMovementAdmin=createServerFn({method:"POST"})
 .middleware([requireOwnerRole])
 .validator((input:unknown)=>z.object({
  movementId:uuid,versionId:uuid,expectedRevision:z.number().int().positive()
 }).parse(input))
 .handler(async({data,context})=>{
  const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
  const {data:rows,error}=await (supabaseAdmin as any).rpc("rubi_restore_movement_version",{
   p_movement_id:data.movementId,p_version_id:data.versionId,
   p_expected_revision:data.expectedRevision,p_actor:context.userId
  });
  if(error)throw error;
  const row=rows?.[0];
  if(!row)throw new Error("A restauração não foi registrada.");
  return {id:String(row.id),revision:Number(row.revision),restoredVariants:Number(row.restored_variants)};
 });
