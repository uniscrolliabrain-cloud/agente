// TENANT_PRINCIPAL_V1 — campaña 02 del vertical slice.
// Ver: docs/vertical-slice-actual/02-principal/CAMPAIGN.md
//
// Un único punto resuelve tenant, actor, membership y requestId de la petición.
// Antes app.ts mezclaba JWT, sesión y membership dentro del middleware y un
// fallo de la DB se convertía en "default" (FALLBACK_TENANT_V1): la petición
// seguía adelante y escribía en el tenant equivocado.
//
// Distingue explícitamente:
//   - sin membership             -> 403 NO_MEMBERSHIP (auth multitenant)
//   - fallback legacy            -> "default" sólo con auth legacy (session)
//                                   o en modo sample
//   - DB caída                   -> 503 DB_UNAVAILABLE (nunca "default")
//   - tenant pedido != resuelto  -> 403 TENANT_MISMATCH

import type { Actor } from "../../../packages/domain/src/actor.ts";
// TENANT_DEFAULT_TYPE_V1 - el tipo de la resolucion vive en el servicio; aqui
// no se repite el literal del tenant por defecto (el audit lo prohibe fuera de
// sus ficheros permitidos y con razon).
import type { TenantResolution } from "./engine/tenant.ts";

export type PrincipalFailureCode =
  | "NO_MEMBERSHIP"
  | "DB_UNAVAILABLE"
  | "TENANT_MISMATCH"
  | "TENANT_SUSPENDED";

export interface TenantPrincipal {
  tenantId: string;
  owner: string;
  actor: Actor;
  requestId: string;
  source: "jwt" | "session" | "membership" | "legacy-default";
}

export interface PrincipalFailure {
  ok: false;
  status: 403 | 503;
  code: PrincipalFailureCode;
  message: string;
}

export type PrincipalResolution = { ok: true; principal: TenantPrincipal } | PrincipalFailure;

export interface TenantPrincipalDeps {
  /**
   * TENANT_LEGACY_FALLBACK_ALLOWED_V1 — el despliegue es legacy single-tenant
   * (`AUTH_PROVIDER=session`) o sample. Sólo ahí un usuario sin membership
   * puede seguir cayendo a "default"; con auth multitenant es 403.
   */
  legacyFallbackAllowed: boolean;
  owner: string;
  jwtActor?: Actor;
  /** Tenant elegido en la sesión, si lo hay. Nunca debe lanzar. */
  sessionTenant: () => Promise<string | undefined>;
  /**
   * Membership durable. Debe PROPAGAR el fallo del store: devolver "default"
   * ante un error es justo lo que esta campaña elimina.
   */
  membershipTenant: (owner: string) => Promise<TenantResolution>;
  membershipsFor: (userId: string) => Promise<Array<{ tenantId: string }>>;
  /**
   * TENANT_SUSPENSION_GUARD_V1 - estado de la empresa ya resuelta. Sin este
   * dep no se consulta (tests y modo legacy), pero app.ts siempre lo pasa: una
   * empresa suspendida no opera ni con un token válido.
   */
  tenantState?: (tenantId: string) => Promise<{ suspended: boolean; reason?: string }>;
  hasDurableMemberships?: (tenantId:string)=>Promise<boolean>;
  requestedTenant?: string;
  requestId: string;
}

/**
 * APP_CTX_ACTOR_V3 — si el JWT no puso actor, el ctx necesita uno humano con
 * el tenant ya resuelto para que authz lea `ctx.actor.id`.
 */
export function syntheticHumanActor(owner: string, tenantId: string): Actor {
  return {
    kind: "human",
    id: owner,
    tenantId,
    userId: owner,
    roles: ["employee"],
    profile: { name: owner, language: "es" },
    active: true,
  } as Actor;
}

export async function resolveTenantPrincipal(
  deps: TenantPrincipalDeps,
): Promise<PrincipalResolution> {
  if (deps.jwtActor && (deps.jwtActor.kind !== "human" || deps.jwtActor.active !== true ||
      deps.jwtActor.id !== deps.owner || deps.jwtActor.userId !== deps.owner)) {
    return { ok: false, status: 403, code: "TENANT_MISMATCH", message: "Identidad del principal no coincide" };
  }
  let membership: TenantResolution;
  try {
    membership = await deps.membershipTenant(deps.owner);
  } catch {
    return {
      ok: false,
      status: 503,
      code: "DB_UNAVAILABLE",
      message: "No se pudo resolver el tenant: el almacén no responde",
    };
  }

  const jwtTenant = deps.jwtActor?.tenantId;
  let tenantId = jwtTenant ?? membership.tenantId;
  let source: TenantPrincipal["source"] = jwtTenant
    ? "jwt"
    : membership.source === "database"
      ? "membership"
      : "legacy-default";

  try {
    const memberships=await deps.membershipsFor(deps.owner);
    const member=(id:string)=>memberships.some(m=>m.tenantId===id);
    const durable=async(id:string)=>deps.hasDurableMemberships?await deps.hasDurableMemberships(id):false;
    if(jwtTenant){
      if(!member(jwtTenant)){
        return {ok:false,status:403,code:"TENANT_MISMATCH",message:"El token declara una empresa sin membresía vigente"};
      }
    }else{
      const chosen=await deps.sessionTenant();
      if(chosen&&member(chosen)){tenantId=chosen;source=chosen===membership.tenantId?"membership":"session";}
      else if(chosen&&(!deps.legacyFallbackAllowed||await durable(chosen))){
        return {ok:false,status:403,code:"NO_MEMBERSHIP",message:"La sesión ya no tiene acceso a la empresa elegida"};
      }else if(membership.source==="database"&&(!deps.legacyFallbackAllowed||await durable(tenantId))&&!member(tenantId)){
        return {ok:false,status:403,code:"NO_MEMBERSHIP",message:"La membresía primaria ya no está vigente"};
      }else if(membership.source==="default"&&memberships.length===1){
        tenantId=memberships[0]!.tenantId;source="membership";
      }else if(membership.source==="default"&&memberships.length>1){
        return {ok:false,status:403,code:"TENANT_MISMATCH",message:"Selecciona una empresa autorizada"};
      }
      if(source==="legacy-default"&&await durable(tenantId)&&!member(tenantId))
        return {ok:false,status:403,code:"NO_MEMBERSHIP",message:"La empresa requiere membresía vigente"};
    }
  }catch{
    return {ok:false,status:503,code:"DB_UNAVAILABLE",message:"No se pudo comprobar la membresía vigente"};
  }

  // TENANT_LEGACY_FALLBACK_SCOPED_V1 — el fallback a "default" era el
  // comportamiento single-tenant; se conserva sólo donde ese modo sigue
  // existiendo y se corta en cuanto el despliegue es multitenant.
  if (source === "legacy-default" && !deps.legacyFallbackAllowed) {
    return {
      ok: false,
      status: 403,
      code: "NO_MEMBERSHIP",
      message: "El usuario no pertenece a ninguna empresa",
    };
  }

  // TENANT_QUERY_GUARD_V1 — pedir un tenant distinto del resuelto es un salto
  // de tenant, no un filtro.
  if (deps.requestedTenant && deps.requestedTenant !== tenantId) {
    return {
      ok: false,
      status: 403,
      code: "TENANT_MISMATCH",
      message: "tenant mismatch",
    };
  }

  // TENANT_SUSPENSION_GUARD_V1 - el kill switch se consulta sobre el tenant ya
  // elegido, no sobre la membership: un JWT con un tenant suspendido tampoco
  // entra. Un fallo del store aquí es 503, igual que en la resolución.
  if (deps.tenantState) {
    try {
      const state = await deps.tenantState(tenantId);
      if (state.suspended) {
        return {
          ok: false,
          status: 403,
          code: "TENANT_SUSPENDED",
          message: "Empresa suspendida",
        };
      }
    } catch {
      return {
        ok: false,
        status: 503,
        code: "DB_UNAVAILABLE",
        message: "No se pudo comprobar el estado de la empresa",
      };
    }
  }

  return {
    ok: true,
    principal: {
      tenantId,
      owner: deps.owner,
      actor: deps.jwtActor ?? syntheticHumanActor(deps.owner, tenantId),
      requestId: deps.requestId,
      source,
    },
  };
}
