# Data source: etender.uzex.uz

Verified on 2026-12-19.

## Compliance check (done before any bulk fetch)

| Check | Result |
|---|---|
| `https://etender.uzex.uz/robots.txt` | `User-agent: *` / `Disallow:` (empty), so all paths are allowed |
| Terms of use | No public terms-of-use page for anonymous visitors was found. The only agreement documents linked from the app (`assets/file/agr/*`) are participant registration/acceptance forms that bind registered account holders. Nothing found forbids reading the public lists. |
| Login / CAPTCHA | The lists we use are shown to anonymous visitors. We send no credentials, cookies or tokens. |
| Request signing | The web app adds a `Validation` header (RSA-encrypted `path~date`) to its API calls. **The public list endpoints answer without it, and we do not generate or send it.** If the API starts requiring it, the fetcher gets a 4xx/non-JSON answer and stops. That would count as a block, and we would not work around it. |

Alternative source named in the brief: Apify actor `a-g-d/uz-uzex` (same data as JSON). Not used so far.

## How endpoints were found

We did not guess. They were read from the site's own Angular bundle
(`https://etender.uzex.uz/main.*.js`):

- `environment.serverUrl = "https://apietender.uzex.uz"`
- service `getLots(f)` -> `POST /api/common/TradeList`
- service `getDeals(f)` -> `POST /api/common/DealsList` (the page sets `System_Id = 0`, `currencyId = +undefined` -> `null`)
- service `getLot(id)` -> `GET /api/common/GetTrade/{id}/0`
- route `lot/:id`, so the public lot page is `https://etender.uzex.uz/lot/{id}`

Each was then checked with a single live request before any paging.

## Endpoints used

### Open tenders: `POST https://apietender.uzex.uz/api/common/TradeList`

Body: `{"From": 1, "To": 200, "System_Id": 0}` (1-based, inclusive; 200 rows/page verified).

| Brief field | Source field |
|---|---|
| id | `id` |
| displayNo | `display_no` |
| title | `name` |
| customerName | `seller_name` |
| customerTin | `seller_tin` |
| estimatedCost | `cost` |
| currency | `currency_codeabc` (e.g. `UZS`) |
| startAt / endAt | `start_date` / `end_date` (Tashkent local time, no offset) |
| region / district | `region_name` / `district_name` (Cyrillic) |
| detailUrl | derived: `https://etender.uzex.uz/lot/{id}` |
| (extra) | `type_id` (1 = competitive selection, 2 = tender), `category_name` (always null in samples), `total_count` |

### Completed deals: `POST https://apietender.uzex.uz/api/common/DealsList`

Body: `{"From": 1, "To": 200, "System_Id": 0, "currencyId": null}`, optionally
`"Keyword": "<text>"` (title search) or `"CustomerTin": "<tin>"`.

| Brief field | Source field |
|---|---|
| id | `deal_id` |
| tradeId | `trade_id` |
| title | `category_name` (despite its name, it holds the lot title) |
| customerName / customerTin | `customer_name` / `customer_inn` |
| providerName / providerTin | `provider_name` / `provider_inn` |
| startCost / dealCost | `start_cost` / `deal_cost` |
| currency | `currency_name` (localized name, e.g. `Сум`) |
| participantsCount | `participants_count` |
| dealAt | `deal_date` |
| detailUrl | derived: `https://etender.uzex.uz/lot/{trade_id}` |

### Lot detail: `GET https://apietender.uzex.uz/api/common/GetTrade/{id}/0`

Not used in bulk. A sample shows `pledge_name` ("Zakalat talab etiladi") but
`pledge_value = 0`, which confirms there is no reliable deposit amount. The UI shows
"Lot sahifasida tekshiring". It also has `budget_products[].Category_Id`, a possible
future replacement for title classification.

## Fetch policy

See `tools/snapshot/src/config.ts`: one request at a time, at least 1.1 s apart, 30 s
timeout, retries only for 5xx/network/429 with exponential backoff, generic
User-Agent, `redirect: error`. Raw bodies are saved verbatim with a SHA-256 in
`data/snapshots/<runId>/manifest.json`.
