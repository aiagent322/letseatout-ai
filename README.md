# LetsEatOut.ai — Arizona, California, Texas and Baja California Restaurant Directory

Free restaurant directories for Arizona, California, Texas and Baja California. No pay-to-play. No fake ratings. Just where to eat.

## Live Site
https://letseatout.ai

## Markets

| Market | URL | Listings |
|--------|-----|----------|
| Scottsdale, AZ | /scottsdale | 124 |
| Sedona Area, AZ | /sedona | 94 |
| Prescott Area, AZ | /prescott | 219 |
| Cave Creek · Carefree, AZ | /cave-creek | 50 |
| Wickenburg Area, AZ | /wickenburg | 36 |
| US-60 Corridor, AZ | /us-60 | 40 |
| Peoria, AZ | /peoria | 38 |
| Queen Creek, AZ | /queen-creek | 144 |
| Flagstaff & Area, AZ | /flagstaff | 208 |
| Buckeye, AZ | /buckeye | 93 |
| Verde Valley, AZ | /verde-valley | 74 |
| Payson & Rim Country, AZ | /payson | 66 |
| Globe & Miami, AZ | /globe | 31 |
| Show Low & Snowflake, AZ | /show-low | 33 |
| Kingman & Area, AZ | /kingman | 49 |
| Winslow & Holbrook, AZ | /winslow | 35 |
| Benson, AZ | /benson | 26 |
| Willcox & Bowie, AZ | /willcox | 20 |
| Tombstone, AZ | /tombstone | 13 |
| Grand Canyon Area, AZ | /grand-canyon | 30 |
| Indio, CA | /indio/ | 118 |
| Coachella, CA | /coachella/ | 55 |
| Palm Desert, CA | /palm-desert/ | 220 |
| Burbank, CA | /burbank/ | 32 |
| Mineral Wells, TX | /mineral-wells | 33 |
| Weatherford, TX | /weatherford | 128 |
| Stephenville, TX | /stephenville | 38 |
| Gonzales, TX | /gonzales | 29 |
| Stanton, TX | /stanton | 7 |
| Decatur, TX | /decatur | 43 |
| Hamilton, TX | /hamilton | 14 |
| Karnes City, TX | /karnes-city | 12 |
| Tijuana, Baja California | /tijuana/ | 100 |
| Rosarito, Baja California | /rosarito/ | 27 |
| Ensenada, Baja California | /ensenada/ | 52 |
| Valle de Guadalupe, Baja California | /valle-de-guadalupe/ | 17 |
| Maneadero · La Bufadora, Baja California | /maneadero-la-bufadora/ | 13 |
| San Vicente, Baja California | /san-vicente/ | 4 |
| San Quintín, Baja California | /san-quintin/ | 22 |
| El Rosario · Cataviña, Baja California | /el-rosario-catavina/ | 3 |
| Guerrero Negro, Baja California | /guerrero-negro/ | 12 |
| San Ignacio, Baja California | /san-ignacio/ | 4 |
| Ciudad Constitución, Baja California | /ciudad-constitucion/ | 12 |
| Puerto San Carlos, Baja California | /puerto-san-carlos/ | 10 |
| Todos Santos, Baja California | /todos-santos/ | 19 |
| Pescadero · Cerritos, Baja California | /pescadero-cerritos/ | 12 |
| Cabo San Lucas, Baja California | /cabo-san-lucas/ | 63 |
| San José del Cabo, Baja California | /san-jose-del-cabo/ | 40 |
| Los Barriles, Baja California | /los-barriles-east-cape/ | 15 |
| Santiago · Miraflores, Baja California | /santiago-miraflores/ | 3 |
| El Triunfo, Baja California | /el-triunfo/ | 5 |
| La Paz, Baja California | /la-paz/ | 27 |
| Loreto, Baja California | /loreto/ | 8 |
| Mulegé, Baja California | /mulege/ | 6 |
| Santa Rosalía, Baja California | /santa-rosalia/ | 4 |
| San Felipe, Baja California | /san-felipe/ | 9 |
| Mexicali, Baja California | /mexicali/ | 89 |
| Tecate, Baja California | /tecate/ | 20 |
| Los Algodones, Baja California | /los-algodones/ | 8 |

**Network Total: 2,756 listings**

## Architecture

Static single-file HTML — one `index.html` per city folder.
Deployed via GitHub → Cloudflare Pages.

```
letseatout-ai/
├── index.html              ← Network hub (letseatout.ai/)
├── scottsdale/index.html   ← letseatout.ai/scottsdale
├── sedona/index.html       ← letseatout.ai/sedona
├── prescott/index.html     ← letseatout.ai/prescott
├── cave-creek/index.html   ← letseatout.ai/cave-creek
├── wickenburg/index.html   ← letseatout.ai/wickenburg
├── peoria/index.html       ← letseatout.ai/peoria
├── queen-creek/index.html  ← letseatout.ai/queen-creek
├── flagstaff/index.html    ← letseatout.ai/flagstaff
├── buckeye/index.html      ← letseatout.ai/buckeye
├── verde-valley/index.html ← letseatout.ai/verde-valley
├── payson/index.html       ← letseatout.ai/payson
├── globe/index.html        ← letseatout.ai/globe
├── show-low/index.html     ← letseatout.ai/show-low
├── kingman/index.html      ← letseatout.ai/kingman
├── winslow/index.html      ← letseatout.ai/winslow
├── benson/index.html       ← letseatout.ai/benson
├── willcox/index.html      ← letseatout.ai/willcox
├── tombstone/index.html    ← letseatout.ai/tombstone
├── grand-canyon/index.html ← letseatout.ai/grand-canyon
├── sitemap.xml
├── robots.txt
├── _redirects              ← Cloudflare Pages redirects
└── _headers                ← Cloudflare Pages cache/security headers
```

## Deployment

1. Push to GitHub main branch
2. Cloudflare Pages auto-deploys on push
3. Custom domain: letseatout.ai (set in Cloudflare Pages settings)

## Baja California

The Baja section lives at /baja with one market per town or cluster of towns, built from Google Maps business listings and ordered down the Pacific side of the peninsula, then back up the Gulf of California side, with inland and border towns last. Tijuana and Mexicali are a curated list of top-rated places in its tourist areas, not full coverage. A place needs a located address, map coordinates, and a phone number or posted hours.

## Adding a New City

1. Copy any city folder (e.g. `scottsdale/`)
2. Rename folder to the new city slug
3. Update: title, meta description, h1, hero text, zone list, cuisine chips, DATA array
4. Add city card to `index.html`
5. Add URL to `sitemap.xml`
6. Push to GitHub

## Data Format

Each restaurant in the DATA array:
```json
{
  "id": "RB-SCOTTS-00001",
  "name": "Restaurant Name",
  "address": "123 Main St",
  "city": "Scottsdale",
  "state": "AZ",
  "zip": "85251",
  "cuisine": "American",
  "is_chain": false,
  "chain_name": "",
  "phone": "(480) 555-1234",
  "lat": 33.4942,
  "lng": -111.9261,
  "quality": 8,
  "zone": "Old Town",
  "description": "Description text."
}
```

For checked listings, use `checkedOn` with the date of the source check. The Cave Creek and Wickenburg cards also support optional `menuUrl`, `hoursUrl`, and `websiteUrl` links to official sources. When changing a directory count, also update its homepage card, the homepage total, and this table.

## Contact
info@letseatout.ai
