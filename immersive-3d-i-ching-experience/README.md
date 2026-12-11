# YIJING Atlas / 易境

A bilingual, interactive knowledge space for all 64 I Ching hexagrams. Chinese is the default language; English is available throughout the atlas, library, guide, and individual hexagrams.

## Run

- `npm install`
- `npm run dev`
- `npm run build` creates the production site in `dist/`.
- `npm run preview` serves the production build locally.

No API keys, account, external content service, or backend is required. Fonts are served locally. Language and bookmarks are stored in the current browser's local storage.

## Explore

- Rotate the spatial atlas with a pointer, touch, or the arrow keys when the network group is focused. Scroll or use the view controls to zoom.
- Select a node to preview it; select it again, or use the preview action, to open its detail. Keyboard users can Tab to a node and press Enter.
- Switch between the sphere, binary arrangement, and upper/lower trigram matrix. Toggle one-line, complementary, and reversed relationships independently.
- Select a lower-trigram color to highlight its hexagrams. Search by Chinese name, English name, pinyin (with or without tone marks), nature image, or number.
- Open a hexagram to read its image, contemporary interpretation, structure, and related hexagrams. Toggle any of its six lines to discover the exact resulting hexagram.
- The four-step introduction includes interactive yin/yang lines, all eight trigrams, a trigram composer, and a line-change experiment.
- Bookmark a hexagram and find it in the library's bookmarks filter. Detail links use `#hexagram/1` through `#hexagram/64`.

## Model

`src/data.ts` contains the full bilingual content and the relation algorithms. Each hexagram uses six bits, with yang = 1, yin = 0, and the bottom line as the least significant bit. The displayed ordinal is its King Wen number, not the bit value.

- One-line change: XOR with one bit. There are six neighbors per node and 192 undirected edges.
- Complement: XOR with 63. There are 32 pairs.
- Reversal: reverse all six lines. There are 28 distinct pairs and eight self-reversing hexagrams.
- Nuclear hexagram: original lines 2, 3, 4, 3, 4, 5, read bottom to top.
- Matrix: upper trigrams are columns and lower trigrams are rows.

The 3D scene uses a lightweight Canvas perspective projection with depth-sorted, keyboard-accessible HTML node controls. It does not require WebGL. Layout transitions, zoom, and rotation share a render loop capped near 30 fps; the loop avoids drawing when idle or when the document is hidden. Canvas resolution is capped, and reduced-motion preferences disable automatic rotation and animated layout interpolation.

Spatial distance and the sphere's layout are modern presentation choices, not traditional claims about hexagram similarity or ancient astronomy. Binary notation is an explanatory structural analogy, not a scientific validation of divination.

## Content

The upper/lower trigram mapping and King Wen sequence are checked against the received 64-hexagram matrix. Chinese image excerpts are from the public-domain Image Commentary of the Zhouyi, converted to simplified Chinese. The English images and explanatory summaries are concise contemporary renderings for this project, not claims to a single authoritative interpretation.

- Original text and a historical translation: https://ctext.org/book-of-changes
- Structural reference: https://en.wikipedia.org/wiki/Hexagram_(I_Ching)

The app is for cultural learning and reflection, not prediction or professional advice. Historically gendered passages are contextualized rather than presented as modern prescriptions.

## Verify

- `npx tsc --noEmit`
- `npx playwright install --with-deps chromium` on a new test environment.
- `npx playwright test`

`tests/atlas.spec.ts` checks all 64 trigram mappings, every one-line connection, complementary/reversed/nuclear transformations, bilingual search, bookmarks, the interactive guide, mobile layouts, keyboard operation, reduced motion, deep links, and browser history.

## Files

- `src/App.tsx`: application state, language, navigation, controls, and preview.
- `src/components/Atlas.tsx`: 3D projection, relation rendering, spatial interaction, and accessible nodes.
- `src/components/Detail.tsx`: meaning, structure, relationships, and line-change experiment.
- `src/components/Learning.tsx`: progressive interactive introduction.
- `src/components/Library.tsx`: searchable and filterable hexagram library.
- `src/index.css`: responsive visual system, typography, and reduced-motion rules.
- `public/fonts/`: local font subsets and their SIL Open Font Licenses.
