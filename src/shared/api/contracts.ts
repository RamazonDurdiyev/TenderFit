/**
 * API contract with the TenderFit backend (backend TZ §8), as zod schemas.
 *
 * Every response is parsed with these schemas before it reaches the UI, so a
 * contract drift surfaces as a clear error instead of a half-rendered screen.
 * Objects are non-strict: unknown fields added by the backend are ignored.
 */

import { z } from 'zod';

const isoDateTime = z.iso.datetime({ offset: true });

// ------------------------------------------------------------------ shared

export const MoneySchema = z.object({
  amount: z.number(),
  currency: z.string().nullable(),
});

export const RegionRefSchema = z.object({ key: z.string(), nameUz: z.string() });
export const CategoryRefSchema = z.object({ id: z.string(), labelUz: z.string() });
export const SourceLinkSchema = z.object({ labelUz: z.string(), url: z.url() });

export const MetaSchema = z.object({
  /** When the source data was fetched. */
  dataAsOf: isoDateTime,
  /** The clock the backend used for time-dependent values. */
  now: isoDateTime,
});

export const LotSummarySchema = z.object({
  id: z.number().int(),
  displayNo: z.string(),
  title: z.string(),
  customer: z.object({ name: z.string(), tin: z.string() }),
  budget: MoneySchema,
  region: RegionRefSchema.nullable(),
  district: z.string().nullable(),
  categories: z.array(CategoryRefSchema),
  startAt: isoDateTime,
  endAt: isoDateTime,
  timeLeft: z.object({
    isOpen: z.boolean(),
    days: z.number().int().nonnegative(),
    hours: z.number().int().nonnegative(),
  }),
  sourceUrl: z.url(),
});

export const VerdictValueSchema = z.enum(['KIR', 'EHTIYOT_BOL', 'KIRMA']);

export const VerdictSummarySchema = z.object({
  verdict: VerdictValueSchema,
  counts: z.object({
    good: z.number().int(),
    warn: z.number().int(),
    block: z.number().int(),
    unknown: z.number().int(),
  }),
});

// ----------------------------------------------------------------- profile

export const PROFILE_LIMITS = {
  maxCategories: 10,
  maxRegions: 14,
  maxContractValue: 1e13,
} as const;

export const ProfileSchema = z.object({
  categories: z.array(z.string().min(1)).min(1).max(PROFILE_LIMITS.maxCategories),
  regions: z.array(z.string().min(1)).max(PROFILE_LIMITS.maxRegions),
  maxContractValue: z.number().positive().max(PROFILE_LIMITS.maxContractValue),
});

// ----------------------------------------------------------- GET /reference

export const ReferenceResponseSchema = z.object({
  categories: z.array(CategoryRefSchema),
  regions: z.array(RegionRefSchema),
  defaults: z.object({
    category: z.string().nullable(),
    currency: z.string(),
  }),
});

// ---------------------------------------------------------------- GET /lots

export const LotListResponseSchema = z.object({
  items: z.array(z.object({ lot: LotSummarySchema, verdict: VerdictSummarySchema.nullable() })),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  meta: MetaSchema,
});

// ----------------------------------------------------------- GET /lots/:ref

export const LotDetailResponseSchema = z.object({
  lot: LotSummarySchema,
  procedure: z.object({ typeId: z.number().int().nullable(), typeUz: z.string().nullable() }),
  deposit: z.object({
    status: z.literal('CHECK_ON_LOT_PAGE'),
    messageUz: z.string(),
    sourceUrl: z.url(),
  }),
  meta: MetaSchema,
});

// --------------------------------------------------- POST /lots/:ref/verdict

export const SignalKeySchema = z.enum(['category', 'timeLeft', 'budget', 'region', 'competition', 'buyerConcentration']);
export const SignalStatusSchema = z.enum(['GOOD', 'WARN', 'BLOCK', 'UNKNOWN']);
export const CompetitionLevelSchema = z.enum(['past', 'orta', 'yuqori']);

export const SignalSchema = z.object({
  key: SignalKeySchema,
  status: SignalStatusSchema,
  reasonKey: z.string(),
  reasonParams: z.record(z.string(), z.union([z.string(), z.number()])),
  reasonUz: z.string(),
  evidence: z.object({
    facts: z.array(z.object({ labelUz: z.string(), value: z.string() })),
    sources: z.array(SourceLinkSchema),
  }),
  sampleSize: z.number().int().nonnegative().nullable(),
});

export const DealSummarySchema = z.object({
  id: z.number().int(),
  title: z.string(),
  customerName: z.string(),
  providerName: z.string().nullable(),
  startCost: MoneySchema.nullable(),
  dealCost: MoneySchema.nullable(),
  participantsCount: z.number().int().nullable(),
  dealAt: isoDateTime,
  sourceUrl: z.url(),
});

export const ChecklistItemSchema = z.object({
  key: z.string(),
  textUz: z.string(),
  scope: z.literal('GENERAL'),
});

export const VerdictResponseSchema = z.object({
  lot: LotSummarySchema,
  verdict: VerdictValueSchema,
  competitionLevel: CompetitionLevelSchema.nullable(),
  signals: z.array(SignalSchema),
  similarDeals: z.object({
    category: CategoryRefSchema.nullable(),
    windowMonths: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    items: z.array(DealSummarySchema),
  }),
  checklist: z.array(ChecklistItemSchema),
  disclaimerUz: z.string(),
  meta: MetaSchema,
});

// ------------------------------------------------------------------ errors

export const ErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});

// ------------------------------------------------------------------- types

export type Money = z.infer<typeof MoneySchema>;
export type RegionRef = z.infer<typeof RegionRefSchema>;
export type CategoryRef = z.infer<typeof CategoryRefSchema>;
export type SourceLink = z.infer<typeof SourceLinkSchema>;
export type Meta = z.infer<typeof MetaSchema>;
export type LotSummary = z.infer<typeof LotSummarySchema>;
export type VerdictValue = z.infer<typeof VerdictValueSchema>;
export type VerdictSummary = z.infer<typeof VerdictSummarySchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type ReferenceResponse = z.infer<typeof ReferenceResponseSchema>;
export type LotListResponse = z.infer<typeof LotListResponseSchema>;
export type LotDetailResponse = z.infer<typeof LotDetailResponseSchema>;
export type SignalKey = z.infer<typeof SignalKeySchema>;
export type SignalStatus = z.infer<typeof SignalStatusSchema>;
export type CompetitionLevel = z.infer<typeof CompetitionLevelSchema>;
export type Signal = z.infer<typeof SignalSchema>;
export type DealSummary = z.infer<typeof DealSummarySchema>;
export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;
export type VerdictResponse = z.infer<typeof VerdictResponseSchema>;
