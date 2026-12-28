/* Product range for the #products showcase.
   Names, categories, types, origins, seasons and packing follow the client's reference list (solsticellp.com, read
   28 Dec 2026), which itself marks most seasons and packing as "suggested": confirm each line with the client.
   Mango, grapes, cardamom and maize come from assets/js/data.js. Descriptions are our own.
   img: a name made by tools/prep_products.py; without it the product shows as a carton label. scene: revealed on click. */
const farm = (n) => `/images/company/${n}.webp`;
const photo = (n) => `/images/products/${n}.webp`;
const row = (dir, cat, name, word, c, type, origin, season, pack, note, img, scene) =>
  ({ id: name.toLowerCase().replace(/[^a-z]+/g, '-'), dir, cat, name, word, c, type, origin, season, pack, note, img, scene });
const out = (...a) => row('Export', ...a);
const inn = (...a) => row('Import', ...a);
const YEAR = 'Year-round';

export const RANGE = [
  out('Fresh fruit', 'Alphonso Mango', 'Mango', '#f7a823', 'Ratnagiri, 220–280 g', 'Ratnagiri & Devgad, India', 'Mar–Jun', '3 kg / 12-count cartons', 'Saffron flesh, almost no fibre, and a scent that fills the room.', 'alphonso-mango', farm('advisor')),
  out('Spices', 'Whole Turmeric', 'Turmeric', '#e39a12', 'Whole turmeric', 'India', YEAR, 'Bulk bags', 'Dried fingers with a deep orange break, ready to grind.', 'turmeric-fingers', photo('turmeric-fingers')),
  out('Pomegranate', 'Bhagwa Pomegranate', 'Bhagwa', '#e0344c', 'Bhagwa', 'India', 'Sep–Feb', 'Export cartons', 'Glossy red skin outside, tightly packed ruby arils inside.', 'pomegranate-bhagwa', farm('farmers-circle')),
  out('Fresh vegetables', 'Onion', 'Onion', '#c0478a', 'Fresh vegetable', 'India', YEAR, 'Export bags', 'Dry-skinned and pungent, with firm rings that hold in the pan.', 'red-onion', photo('red-onion')),
  out('Fresh fruit', 'Cavendish Bananas', 'Banana', '#f2cc2f', 'Premium G9, export grade, sea and air', 'India', YEAR, 'Export cartons', 'Cut green, so the ripening happens close to the shelf.', 'cavendish-banana', farm('advisor')),
  out('Spices', 'Whole Red Chilli', 'Chilli', '#e2351f', 'Whole red chilli', 'India', YEAR, 'Bulk bags', 'Dried whole for colour and heat, to crush, grind or infuse.', 'red-chilli-teja-s17', photo('red-chilli-teja-s17')),
  out('Fresh fruit', 'Thompson Seedless Grapes', 'Grapes', '#a3cc3f', 'Green, 16–18 mm', 'Nashik & Sangli, India', 'Dec–May', '4.5 / 8.2 kg cartons, 500 g punnets', 'Crisp green berries, no seeds, sweet to the stem.', 'thompson-seedless-grapes', farm('farmers-circle')),
  out('Coffee', 'Premium Arabica Coffee Beans', 'Arabica', '#a9b07c', 'Arabica', 'India', YEAR, 'Bulk coffee bags', 'Green beans for roasters who want a softer, more fragrant cup.', 'arabica-plantation-a-washed', photo('arabica-plantation-a-washed')),
  out('Spices', 'Green Cardamom', 'Cardamom', '#8fbb45', '7–8 mm bold', 'Idukki, India', 'Aug–Apr', '10 / 25 kg lined cartons', 'Closed green pods that keep their oil until they are cracked.', 'green-cardamom', photo('green-cardamom')),
  inn('Pulses', 'Tuver (Pigeon Pea)', 'Tuver', '#f0b13a', 'Bulk supply', 'Tanzania', YEAR, 'Bulk supply', 'The pea behind everyday dal, bought by the container.', 'toor-dal-pigeon-peas', photo('toor-dal-pigeon-peas')),
  out('Grains', 'Rice', 'Rice', '#d9cba6', 'Rice', 'India', YEAR, '25 kg and 50 kg bags', 'Long, separate grains for trade, food service and retail packing.', '1121-basmati-rice', photo('1121-basmati-rice')),
  out('Grains', 'Yellow Maize', 'Maize', '#f5b21d', 'Feed grade', 'Karnataka & Bihar, India', 'Oct–May', '50 kg bags or bulk', 'Hard golden kernels for feed mills and starch makers.', 'yellow-maize', farm('maize-rows')),
  out('Coffee', 'Premium Robusta Coffee Beans', 'Robusta', '#93a06b', 'Robusta', 'India', YEAR, 'Bulk coffee bags', 'Fuller body and more crema, the backbone of many espresso blends.', 'robusta-cherry-ab-green-coffee', photo('robusta-cherry-ab-green-coffee')),

  inn('Fresh fruit', 'Dragon Fruit', 'Dragon fruit', '#ee3f8e', 'White flesh, red flesh', 'Vietnam', 'May–Nov', '4.5 kg or 9 kg', 'Scaled pink skin over cool, lightly sweet flesh.', null, farm('dragon-fruit')),
  inn('Fresh fruit', 'Kiwi', 'Kiwi', '#93b83c', 'Green and gold, export grade', 'Chile, New Zealand, Iran', 'Nov–May', 'Premium packing', 'Sharp and green, or golden and honeyed. We bring in both.'),
  inn('Fresh fruit', 'Avocados', 'Avocado', '#7fa045', 'Hass, Fuerte', 'Tanzania', YEAR, 'Export-grade cartons', 'Buttery Hass or smooth-skinned Fuerte, shipped firm.'),
  inn('Fresh fruit', 'Royal Gala Apples', 'Royal Gala', '#e2574c', 'Royal Gala', 'New Zealand, Australia, South Africa, Poland, Chile', 'Aug–Mar', '18 kg cartons', 'Striped red over gold, crisp and gently sweet.'),
  inn('Fresh fruit', 'Flash Gala Apples', 'Flash Gala', '#ef4a3f', '90–125 count, premium sweet', 'South Africa', 'Aug–Mar', 'Export-grade cartons', 'A brighter, fuller red than standard Gala.'),
  inn('Fresh fruit', 'Premium Red Apples', 'Apple', '#d92f36', 'Premium export quality', 'Afghanistan, Iran', 'Aug–Feb', 'Export-grade cartons', 'Deep red dessert apples from high, cool orchards.'),
  inn('Fresh fruit', 'Red Globe Grapes', 'Red Globe', '#c2416b', 'Jumbo, premium sweet', 'China', 'Nov–Mar', 'Export-grade cartons', 'Very large round berries that carry a display on their own.'),
  inn('Fresh fruit', 'Mandarins', 'Mandarin', '#ff8a1f', 'Premium citrus grade', 'South Africa, China', 'Nov–Apr', 'Export-grade cartons', 'Loose skin, easy segments, no knife needed.'),
  inn('Fresh fruit', 'Valencia Oranges', 'Valencia', '#ff9a2b', 'Premium juice grade', 'Egypt', 'Mar–Oct', 'Export-grade cartons', 'Thin-skinned and heavy with juice, made for the press.'),
  inn('Fresh fruit', 'Apricots', 'Apricot', '#ffab52', 'Premium export quality', 'Kazakhstan', 'Jun–Sep', 'Export-grade cartons', 'A short summer season of velvet skin and honeyed flesh.'),
  inn('Dry fruit', 'Premium Dates', 'Dates', '#b9783f', 'Ajwa, Medjool, Mazafati, Sukkari', 'Saudi Arabia, Iran', YEAR, 'Bulk and retail packs', 'Four varieties, from soft and dark to light and caramel-sweet.'),
  inn('Coffee', 'Premium Coffee Beans', 'Coffee', '#a87c54', 'Arabica, Robusta', 'Tanzania, Vietnam', YEAR, 'Bulk coffee bags', 'Two origins and two species, for blends of any strength.'),
  out('Pomegranate', 'Super Bhagwa Pomegranate', 'Super Bhagwa', '#d2203f', 'Super Bhagwa', 'India', 'Sep–Feb', 'Export cartons', 'A darker, deeper red selection of the Bhagwa type.', null, farm('farmers-circle')),
  out('Fresh vegetables', 'Green Chilli', 'Green chilli', '#6fb13c', 'Fresh vegetable', 'India', YEAR, 'Export cartons', 'Bright, snapping-fresh heat for kitchens and grocers.'),
  out('Fresh vegetables', 'Fresh Ginger', 'Ginger', '#d9b071', 'Fresh vegetable', 'India', YEAR, 'Export cartons', 'Plump rhizomes with a clean, warm bite.'),
  out('Fresh vegetables', 'Okra', 'Okra', '#7fae3e', 'Fresh vegetable', 'India', YEAR, 'Export cartons', 'Young, tender pods picked before they turn woody.'),
  out('Fresh vegetables', 'Bitter Gourd', 'Bitter gourd', '#69a84a', 'Fresh vegetable', 'India', YEAR, 'Export cartons', 'Ridged, crisp and properly bitter, as regular cooks expect.'),
  out('Fresh vegetables', 'Drumsticks', 'Drumstick', '#86a653', 'Fresh vegetable', 'India', YEAR, 'Export cartons', 'Long moringa pods for sambar, curries and stews.'),
  out('Fresh vegetables', 'Curry Leaves', 'Curry leaf', '#4f9a49', 'Fresh vegetable', 'India', YEAR, 'Export cartons', 'Glossy sprigs that release their aroma in hot oil.'),
  out('Coconut', 'Semi Husked Coconut', 'Coconut', '#b98a5c', 'Semi husked', 'India', YEAR, 'Export bags', 'Part of the husk stays on to protect the nut in transit.'),
  out('Coconut', 'Fully Husked Coconut', 'Husked', '#c79a6b', 'Fully husked', 'India', YEAR, 'Export bags', 'Clean brown shells, more nuts to every bag.'),
];
