// GRAPH_STATE_MACHINE_V2 - updateEntity valida contra el StateMachineRegistry.
// GRAPH_ENTITY_RESOLVER_V2 - busca duplicados por email, CIF, nombre normalizado.
// B101b_APPLIED
import { randomUUID } from "node:crypto";
import {
  type BusinessEntity,
  type BusinessRelation,
  businessEntitySchema,
  businessRelationSchema,
} from "../../../../../packages/domain/src/business.ts";
import {
  fieldTypeSchema,
  type BusinessSchemaV2,
  type EntityDefinition,
  type FieldDefinition,
  type FieldType,
  type RelationDefinition,
  type StateDefinition,
} from "../../../../../packages/domain/src/business-schema.ts";
import type {
  ConflictDiff,
  ConflictResolution,
  ConflictVersion,
} from "../../../../../packages/domain/src/conflict.ts";
import type { Store } from "../../db.ts";
import { readSchemaForActor } from "./company-schema-store.ts";
import { AppError } from "../../errors.ts";
import type { EventBus } from "../events/index.ts";
import type { StateMachineRegistry } from "../state-machines.ts";

// BUSINESS_SCHEMA_FIELD_TYPE_V1 - tipos de campo que el metamodelo reconoce.
const KNOWN_FIELD_TYPES: ReadonlySet<FieldType> = new Set(fieldTypeSchema.options);

const ENTITY_KIND = "business-entities";
const RELATION_KIND = "business-relations";

export interface CreateEntityInput {
  id?: string;
  type: string;
  name: string;
  status?: string;
  properties?: Record<string, unknown>;
  actor: string;
  source: string;
  confidence?: number;
}

export interface UpdateEntityInput {
  // GRAPH_OPTIMISTIC_LOCK_V1 - version esperada por el cliente. Si no
  // coincide, se devuelve 409 con el diff por campo en vez de pisar el cambio.
  version?: number;
  name?: string;
  status?: string;
  properties?: Record<string, unknown>;
  actor: string;
  source: string;
  confidence?: number;
}

export interface CreateRelationInput {
  id?: string;
  fromEntityId: string;
  toEntityId: string;
  type: string;
  properties?: Record<string, unknown>;
  actor: string;
  source: string;
}

export interface Neighborhood {
  entities: BusinessEntity[];
  relations: BusinessRelation[];
}

export class BusinessGraph {
  constructor(
    private readonly db: Store,
    private readonly bus?: EventBus,
    private readonly stateMachines?: StateMachineRegistry,
  ) {}

  /** JUNTOS_V1 - el cambio y su aviso se guardan en la misma operación. Si el bus guarda en otro sitio, se avisa después, como antes. */
  private async together<T>(change: (tx: Store) => Promise<T>, tell: (saved: T) => Promise<unknown>): Promise<T> {
    if (!this.bus?.usesTransactionStore?.(this.db)) { const saved = await this.db.transaction(change); await tell(saved); return saved; }
    return this.db.transaction(async (tx) => { const saved = await change(tx); await tell(saved); return saved; });
  }
  private async tell(...event: Parameters<EventBus["emit"]>): Promise<void> {
    if (!this.bus) return;
    const said = await this.bus.emit(...event);
    if (this.bus.usesTransactionStore?.(this.db) && !said.persisted && !said.pendingCommit && !said.duplicate) throw new AppError("No se ha podido guardar. Prueba otra vez.", 503);
  }

  // GRAPH_RESOLVER_WIRE_V1 - busca duplicados por cif/email/name antes de crear.
  async createEntity(owner: string, input: CreateEntityInput): Promise<BusinessEntity> {
    // BUSINESS_SCHEMA_WIRE_V2 - validar contra el schema del tenant.
    await this.validateAgainstSchema(
      owner,
      input.type,
      input.properties ?? {},
      input.status !== undefined ? { status: input.status } : {},
    );
    // GRAPH_RESOLVER_WIRE_V1 - solo si no hay id explicito, buscamos candidatos.
    const id = input.id ?? randomUUID();
    if (!input.id) {
      try {
        const { EntityResolver } = await import("./resolver.ts");
        const matches = await new EntityResolver(this.db).findCandidates(owner, owner, input.type, {
          id,
          type: input.type,
          ...(input.name ? { name: input.name } : {}),
          ...(typeof input.properties?.email === "string" ? { email: input.properties.email } : {}),
          ...(typeof input.properties?.cif === "string" ? { cif: input.properties.cif } : {}),
        });
        const strong = matches.find((m) => m.confidence >= 0.8);
        if (strong) {
          const found = await this.db.get<BusinessEntity>(owner, ENTITY_KIND, strong.existingId);
          if (found) return found;
        }
      } catch {
        // best-effort: si el resolver falla, se crea igual.
      }
    }
    const existing = await this.db.get<BusinessEntity>(owner, ENTITY_KIND, id);
    if (existing) throw new AppError(`Entity already exists: ${id}`, 409);
    const entity = businessEntitySchema.parse({
      id,
      type: input.type,
      name: input.name,
      ...(input.status ? { status: input.status } : {}),
      properties: input.properties ?? {},
      schemaVersion: "1.0",
      // BUSINESS_GRAPH_VERSION_V1 - primera version.
      // BUSINESS_GRAPH_VERSION_REQUIRED_V1
      version: 1,
      provenance: {
        source: input.source,
        actor: input.actor,
        updatedAt: new Date().toISOString(),
        ...(input.confidence !== undefined ? { confidence: input.confidence } : {}),
      },
    });
    return this.together(async (tx) => {
      if (!await tx.insertIfAbsent(owner, ENTITY_KIND, entity)) throw new AppError(`Entity already exists: ${id}`, 409);
      return entity;
    }, () => this.tell(owner, "entity.created", { kind: "entity", id: entity.id }, {
      entityId: entity.id,
      entityType: entity.type,
      version: 1,
    }));
  }

  async updateEntity(owner: string, id: string, patch: UpdateEntityInput): Promise<BusinessEntity> {
    const current = await this.db.get<BusinessEntity>(owner, ENTITY_KIND, id);
    if (!current) throw new AppError(`Entity not found: ${id}`, 404);
    if (patch.version !== undefined && patch.version !== current.version) {
      const version: ConflictVersion = {
        current: current.version,
        expected: patch.version,
        actorId: patch.actor,
        at: new Date().toISOString(),
      };
      const diff: ConflictDiff = Object.fromEntries(
        Object.entries(patch.properties ?? {}).map(([key, after]) => [
          key,
          { before: current.properties[key], after },
        ]),
      );
      const resolution: ConflictResolution = {
        kind: "client-retry",
        note: `entity ${id} changed between reads`,
      };
      throw new AppError(
        `Entity conflict (${resolution.kind}): v${version.current} != v${version.expected}; fields=${Object.keys(diff).join(",")}`,
        409,
      );
    }
    // B101b — si la entidad declara stateMachineId y este patch cambia status,
    // validamos la transicion via StateMachineRegistry. Sin stateMachineId o sin
    // registry, comportamiento previo.
    // BUSINESS_SCHEMA_PATCH_V1 - updateEntity tambien valida el patch contra el
    // schema. Solo los campos tocados: un registro legacy no se invalida por no
    // traer un required historico, pero un cambio de tipo/enum/estado si falla.
    await this.validateAgainstSchema(owner, current.type, patch.properties ?? {}, {
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      onlyFields: Object.keys(patch.properties ?? {}),
    });
    if (
      this.stateMachines &&
      current.stateMachineId &&
      patch.status !== undefined &&
      patch.status !== current.status
    ) {
      const from = current.status ?? "";
      await this.stateMachines.apply(owner, current.stateMachineId, id, from, patch.status, patch.actor);
    }
    const nextVersion = current.version + 1;
    const next = businessEntitySchema.parse({
      ...current,
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      properties: { ...current.properties, ...(patch.properties ?? {}) },
      // BUSINESS_GRAPH_VERSION_V1 - version monotonica. Antes siempre 1.
      version: nextVersion,
      provenance: {
        source: patch.source,
        actor: patch.actor,
        updatedAt: new Date().toISOString(),
        ...(patch.confidence !== undefined ? { confidence: patch.confidence } : {}),
      },
    });
    return this.together(async (tx) => {
      // Dos cambios a la vez: el segundo se entera, no pisa al primero.
      if (!await tx.compareAndSwap(owner, ENTITY_KIND, id, { version: current.version }, next)) throw new AppError(`Entity conflict (client-retry): ${id} changed between reads`, 409);
      return next;
    }, () => this.tell(owner, "entity.updated", { kind: "entity", id }, {
      entityId: id,
      entityType: next.type,
      // BUSINESS_GRAPH_VERSION_V1 - la version real, no 1.
      version: nextVersion,
      changedFields: Object.keys(patch).filter((key) => key !== "actor" && key !== "source"),
    }));
  }

  async getEntity(owner: string, id: string): Promise<BusinessEntity | null> {
    return this.db.get<BusinessEntity>(owner, ENTITY_KIND, id);
  }

  async listEntities(owner: string, type?: string): Promise<BusinessEntity[]> {
    const all = await this.db.list<BusinessEntity>(owner, ENTITY_KIND);
    return type ? all.filter((entity) => entity.type === type) : all;
  }

  async deleteEntity(owner: string, id: string, actor: string): Promise<void> {
    const current = await this.db.get<BusinessEntity>(owner, ENTITY_KIND, id);
    if (!current) throw new AppError(`Entity not found: ${id}`, 404);
    await this.together(async (tx) => {
      const gone = (await tx.list<BusinessRelation>(owner, RELATION_KIND)).filter((r) => r.fromEntityId === id || r.toEntityId === id);
      for (const relation of gone) await tx.remove(owner, RELATION_KIND, relation.id);
      await tx.remove(owner, ENTITY_KIND, id);
      return gone;
    }, async (gone) => {
      for (const relation of gone) await this.tell(owner, "relation.deleted", { kind: "relation", id: relation.id }, { relationId: relation.id });
      await this.tell(owner, "entity.deleted", { kind: "entity", id }, { entityId: id, entityType: current.type });
    });
    void actor;
  }

  // BUSINESS_SCHEMA_WIRE_V2 - valida el payload contra el schema del tenant.
  // Si no hay schema registrado o no hay definicion para ese type, deja pasar.
  private async loadSchema(owner: string): Promise<BusinessSchemaV2 | null> {
    return readSchemaForActor<BusinessSchemaV2>(this.db, owner);
  }

  private async validateAgainstSchema(
    owner: string,
    entityType: string,
    payload: Record<string, unknown>,
    options: { status?: string; onlyFields?: readonly string[] } = {},
  ): Promise<void> {
    const schema = await this.loadSchema(owner);
    if (!schema?.entities) return;
    const def: EntityDefinition | undefined = schema.entities.find((e) => e.type === entityType);
    // BUSINESS_SCHEMA_STATES_V1 - un schema con dos estados iniciales es
    // ambiguo; fail-closed en la validacion, no en el primer update.
    const states: readonly StateDefinition[] = def?.states ?? [];
    if (states.filter((s) => s.initialState).length > 1) {
      throw new AppError(`Entity ${entityType} declares more than one initial state`, 422);
    }
    // BUSINESS_SCHEMA_RELATIONS_V1 - una relacion que apunta a un tipo que el
    // schema no declara se detecta al leer, no al pintar el grafo.
    const relations: readonly RelationDefinition[] = schema.relations ?? [];
    for (const relation of relations) {
      if (relation.fromType !== entityType && relation.toType !== entityType) continue;
      const known = relation.fromType === entityType ? relation.toType : relation.fromType;
      if (!schema.entities.some((e) => e.type === known)) {
        throw new AppError(`Relation ${relation.type} references unknown entity ${known}`, 422);
      }
    }
    if (!def) return;
    // BUSINESS_SCHEMA_STATE_NAME_V1 - si el schema declara estados, un status
    // fuera de esa lista no se persiste (create ni update).
    if (
      options.status !== undefined &&
      states.length > 0 &&
      !states.some((state) => state.name === options.status)
    ) {
      throw new AppError(`Entity ${entityType} status ${options.status} is not declared`, 422);
    }
    const onlyFields = options.onlyFields ? new Set(options.onlyFields) : null;
    const fields: readonly FieldDefinition[] = def.fields ?? [];
    for (const field of fields) {
      if (onlyFields && !onlyFields.has(field.name)) continue;
      // BUSINESS_SCHEMA_FIELD_TYPE_V1 - un schema guardado con un tipo que el
      // metamodelo ya no conoce falla fail-closed, no se ignora.
      if (!KNOWN_FIELD_TYPES.has(field.type)) {
        throw new AppError(
          `Entity ${entityType} field ${field.name} has unknown type ${String(field.type)}`,
          422,
        );
      }
      const value = payload[field.name];
      if (field.required && (value === undefined || value === null)) {
        throw new AppError(`Entity ${entityType} requires field ${field.name}`, 422);
      }
      if (value === undefined || value === null) continue;
      if (field.type === "number" && typeof value !== "number") {
        throw new AppError(`Field ${field.name} must be number`, 422);
      }
      if (field.type === "boolean" && typeof value !== "boolean") {
        throw new AppError(`Field ${field.name} must be boolean`, 422);
      }
      if (field.type === "enum" && field.enumValues && !field.enumValues.includes(String(value))) {
        throw new AppError(`Field ${field.name} must be one of ${field.enumValues.join(", ")}`, 422);
      }
    }
  }

  async createRelation(owner: string, input: CreateRelationInput): Promise<BusinessRelation> {
    const id = input.id ?? randomUUID();
    const from = await this.db.get<BusinessEntity>(owner, ENTITY_KIND, input.fromEntityId);
    if (!from) throw new AppError(`From entity not found: ${input.fromEntityId}`, 404);
    const to = await this.db.get<BusinessEntity>(owner, ENTITY_KIND, input.toEntityId);
    if (!to) throw new AppError(`To entity not found: ${input.toEntityId}`, 404);
    // BUSINESS_SCHEMA_RELATION_WIRE_V1 - si el tenant declara relaciones, la
    // relacion debe existir en el schema y sus extremos deben ser del tipo
    // declarado. Sin schema o con schema sin relaciones se mantiene el modo
    // legacy ya existente: no se invalida un grafo anterior al schema.
    const def = this.relationDefinition(await this.loadSchema(owner), input.type);
    if (def) {
      if (from.type !== def.fromType) {
        throw new AppError(
          `Relation ${def.type} requires from type ${def.fromType}, got ${from.type}`,
          422,
        );
      }
      if (to.type !== def.toType) {
        throw new AppError(
          `Relation ${def.type} requires to type ${def.toType}, got ${to.type}`,
          422,
        );
      }
    }
    // BUSINESS_GRAPH_RELATION_NO_SELF_V1
    const relation = businessRelationSchema.parse({
      id,
      fromEntityId: input.fromEntityId,
      toEntityId: input.toEntityId,
      type: input.type,
      properties: input.properties ?? {},
      provenance: {
        source: input.source,
        actor: input.actor,
        updatedAt: new Date().toISOString(),
      },
    });
    // BUSINESS_GRAPH_RELATION_RACE_V1 - antes emitiamos relation.created
    // aunque insertIfAbsent hubiera devuelto null (la relacion ya existia).
    // Eso corrompia el event log factual: decia "se creo" cuando no se creo.
    // BUSINESS_SCHEMA_CARDINALITY_V1 - el chequeo y el insert van en la misma
    // transaccion del Store. Sin indice unico en DB dos transacciones
    // concurrentes en Postgres aun podrian pasar ambas; queda como limite.
    await this.together(async (tx) => {
      if (def && def.cardinality !== "many-to-many") {
        await this.assertCardinality(tx, owner, def, input);
      }
      if (!await tx.insertIfAbsent(owner, RELATION_KIND, relation)) throw new AppError(`Relation already exists: ${id}`, 409);
    }, () => this.tell(owner, "relation.created", { kind: "relation", id: relation.id }, {
      relationId: relation.id,
      fromEntityId: relation.fromEntityId,
      toEntityId: relation.toEntityId,
      relationType: relation.type,
    }));
    return relation;
  }

  private relationDefinition(
    schema: BusinessSchemaV2 | null,
    type: string,
  ): RelationDefinition | null {
    const relations: readonly RelationDefinition[] = schema?.relations ?? [];
    // LEGACY_PERMISSIVE_V1 - sin relaciones declaradas no hay contrato que
    // imponer; los grafos anteriores al schema siguen operando.
    if (relations.length === 0) return null;
    const def = relations.find((relation) => relation.type === type);
    if (!def) {
      throw new AppError(`Relation type ${type} is not declared by the tenant schema`, 422);
    }
    return def;
  }

  // BUSINESS_SCHEMA_CARDINALITY_V1 - one-to-one: ningun extremo puede
  // participar dos veces. one-to-many: el extremo destino admite un solo
  // origen para ese tipo. many-to-many: sin limite.
  private async assertCardinality(
    db: Store,
    owner: string,
    def: RelationDefinition,
    input: CreateRelationInput,
  ): Promise<void> {
    const existing = (await db.list<BusinessRelation>(owner, RELATION_KIND)).filter(
      (relation) => relation.type === def.type,
    );
    if (def.cardinality === "one-to-one") {
      const clash = existing.find(
        (relation) =>
          relation.fromEntityId === input.fromEntityId ||
          relation.toEntityId === input.fromEntityId ||
          relation.fromEntityId === input.toEntityId ||
          relation.toEntityId === input.toEntityId,
      );
      if (clash) {
        throw new AppError(
          `Relation ${def.type} is one-to-one; ${input.fromEntityId}->${input.toEntityId} would violate cardinality`,
          422,
        );
      }
      return;
    }
    const clash = existing.find((relation) => relation.toEntityId === input.toEntityId);
    if (clash) {
      throw new AppError(
        `Relation ${def.type} is one-to-many; ${input.toEntityId} already has a source and would violate cardinality`,
        422,
      );
    }
  }

  async listRelations(owner: string, entityId?: string): Promise<BusinessRelation[]> {
    const all = await this.db.list<BusinessRelation>(owner, RELATION_KIND);
    if (!entityId) return all;
    return all.filter(
      (relation) => relation.fromEntityId === entityId || relation.toEntityId === entityId,
    );
  }

  async neighborhood(owner: string, entityId: string, depth = 1): Promise<Neighborhood> {
    const entities = await this.listEntities(owner);
    const relations = await this.listRelations(owner);
    const entityMap = new Map(entities.map((entity) => [entity.id, entity]));
    const found = new Set<string>([entityId]);
    let frontier = new Set<string>([entityId]);
    for (let level = 0; level < depth; level += 1) {
      const next = new Set<string>();
      for (const relation of relations) {
        if (!frontier.has(relation.fromEntityId) && !frontier.has(relation.toEntityId)) continue;
        next.add(relation.fromEntityId);
        next.add(relation.toEntityId);
      }
      for (const id of next) if (!found.has(id)) found.add(id);
      frontier = next;
      if (next.size === 0) break;
    }
    return {
      entities: [...found]
        .map((id) => entityMap.get(id))
        .filter((entity): entity is BusinessEntity => Boolean(entity)),
      relations: relations.filter(
        (relation) => found.has(relation.fromEntityId) && found.has(relation.toEntityId),
      ),
    };
  }
}
