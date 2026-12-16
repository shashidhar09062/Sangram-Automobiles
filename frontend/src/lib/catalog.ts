import type { Category, GalleryItem, Product } from "./types";

/**
 * Static fallback catalogue mirroring the verified seed data in the backend.
 * It keeps the website renderable if the API is briefly unavailable (for
 * example during a static build). Live data always takes precedence.
 */

const categories: Category[] = [
  {
    id: 1,
    slug: "trolleys-trailers",
    name: { en: "Trolleys & Trailers", mr: "ट्रॉली आणि ट्रेलर", kn: "ಟ್ರಾಲಿ ಮತ್ತು ಟ್ರೇಲರ್" },
    sort_order: 1,
    is_active: true,
  },
  {
    id: 2,
    slug: "dozers-levelers",
    name: { en: "Dozers & Levelers", mr: "डोझर आणि लेव्हलर", kn: "ಡೋಜರ್ ಮತ್ತು ಲೆವೆಲರ್" },
    sort_order: 2,
    is_active: true,
  },
  {
    id: 3,
    slug: "cultivators",
    name: { en: "Cultivators", mr: "कल्टिव्हेटर", kn: "ಕಲ್ಟಿವೇಟರ್" },
    sort_order: 3,
    is_active: true,
  },
];

const images = (
  slug: string,
  items: [string, string][],
): Product["images"] =>
  items.map(([file, alt], index) => ({
    id: index + 1,
    url: `/images/products/${slug}/${file}`,
    alt: { en: alt, mr: alt, kn: alt },
    sort_order: index,
    is_primary: index === 0,
  }));

export const fallbackProducts: Product[] = [
  {
    id: 1,
    slug: "tractor-trolley",
    category_id: 1,
    category: categories[0],
    name: { en: "Tractor Trolley", mr: "ट्रॅक्टर ट्रॉली", kn: "ಟ್ರಾಕ್ಟರ್ ಟ್ರಾಲಿ" },
    short_description: {
      en: "Heavy-duty steel tractor trolley fabricated at our Muchandi workshop for farm and transport work.",
      mr: "शेती आणि वाहतूक कामासाठी मुचंडी येथील आमच्या कार्यशाळेत बनवलेली मजबूत स्टील ट्रॅक्टर ट्रॉली.",
      kn: "ಕೃಷಿ ಮತ್ತು ಸಾಗಣೆ ಕೆಲಸಕ್ಕಾಗಿ ಮುಚಂಡಿಯ ನಮ್ಮ ಕಾರ್ಯಾಗಾರದಲ್ಲಿ ತಯಾರಿಸಿದ ಬಲವಾದ ಉಕ್ಕಿನ ಟ್ರಾಕ್ಟರ್ ಟ್ರಾಲಿ.",
    },
    description: {
      en: "A robust steel tractor trolley built at our Muchandi workshop for carrying farm produce, agricultural inputs and general farm loads. Tipping configuration is available on enquiry. Body size, paint colour and finish are confirmed with each customer before fabrication.",
      mr: "शेतमाल, कृषी निविष्ठा आणि सामान्य शेती वाहतुकीसाठी मुचंडी येथील आमच्या कार्यशाळेत तयार केलेली मजबूत स्टील ट्रॅक्टर ट्रॉली. चौकशीवर टिपिंग पर्याय उपलब्ध आहे. बांधणीचा आकार, रंग आणि फिनिश प्रत्येक ग्राहकासोबत आधी निश्चित केले जाते.",
      kn: "ಕೃಷಿ ಉತ್ಪನ್ನ, ಕೃಷಿ ಇನ್‌ಪುಟ್ ಮತ್ತು ಸಾಮಾನ್ಯ ಕೃಷಿ ಸಾಗಣೆಗಾಗಿ ಮುಚಂಡಿಯ ನಮ್ಮ ಕಾರ್ಯಾಗಾರದಲ್ಲಿ ತಯಾರಿಸಿದ ಬಲವಾದ ಉಕ್ಕಿನ ಟ್ರಾಕ್ಟರ್ ಟ್ರಾಲಿ. ವಿಚಾರಣೆಯ ಮೇರೆಗೆ ಟಿಪ್ಪಿಂಗ್ ಆಯ್ಕೆ ಲಭ್ಯ. ದೇಹದ ಗಾತ್ರ, ಬಣ್ಣ ಮತ್ತು ಫಿನಿಶ್ ಪ್ರತಿ ಗ್ರಾಹಕರೊಂದಿಗೆ ಮೊದಲೇ ನಿಗದಿಯಾಗುತ್ತದೆ.",
    },
    applications: {
      en: "Farm produce transport\nAgricultural input haulage\nGeneral farm material transport",
      mr: "शेतमाल वाहतूक\nकृषी निविष्ठा वाहतूक\nसामान्य शेती साहित्य वाहतूक",
      kn: "ಕೃಷಿ ಉತ್ಪನ್ನ ಸಾಗಣೆ\nಕೃಷಿ ಇನ್‌ಪುಟ್ ಸಾಗಣೆ\nಸಾಮಾನ್ಯ ಕೃಷಿ ಸಾಮಗ್ರಿ ಸಾಗಣೆ",
    },
    customization: {
      en: "Body size, paint colour and tipping configuration can be discussed before fabrication.",
      mr: "बांधणीपूर्वी ट्रॉलीचा आकार, रंग आणि टिपिंग रचना यावर चर्चा करता येते.",
      kn: "ನಿರ್ಮಾಣಕ್ಕೂ ಮೊದಲು ಟ್ರಾಲಿಯ ಗಾತ್ರ, ಬಣ್ಣ ಮತ್ತು ಟಿಪ್ಪಿಂಗ್ ರಚನೆಯ ಬಗ್ಗೆ ಚರ್ಚಿಸಬಹುದು.",
    },
    specs: [],
    quotation_only: true,
    featured: true,
    is_active: true,
    sort_order: 1,
    images: images("tractor-trolley", [
      ["primary.webp", "Orange Sangram tractor trolley, front three-quarter view at the Muchandi workshop"],
      ["side.webp", "Side view of the orange Sangram tractor trolley"],
      ["angle.webp", "Orange tractor trolley with green wheel rim, angled view"],
      ["side-alt.webp", "Orange tractor trolley side profile"],
      ["workshop.webp", "Tractor trolley parked outside the workshop on the Jat-Vijaypur road"],
    ]),
    primary_image: "/images/products/tractor-trolley/primary.webp",
  },
  {
    id: 2,
    slug: "tractor-front-dozer",
    category_id: 2,
    category: categories[1],
    name: { en: "Tractor Front Dozer", mr: "ट्रॅक्टर फ्रंट डोझर", kn: "ಟ್ರಾಕ್ಟರ್ ಫ್ರಂಟ್ ಡೋಜರ್" },
    short_description: {
      en: "Front-mounted tractor dozer blade for pushing soil and levelling farm land.",
      mr: "माती हलवणे आणि शेत जमीन सपाट करण्यासाठी ट्रॅक्टरच्या पुढे बसविलेला डोझर ब्लेड.",
      kn: "ಮಣ್ಣು ಸಾಗಿಸಲು ಮತ್ತು ಜಮೀನು ಸಮತಟ್ಟು ಮಾಡಲು ಟ್ರಾಕ್ಟರ್ ಮುಂಭಾಗಕ್ಕೆ ಅಳವಡಿಸುವ ಡೋಜರ್ ಬ್ಲೇಡ್.",
    },
    description: {
      en: "A front-mounted dozer attachment fabricated for tractors, shown fitted to a tractor in the photographs. The attachment is built in green and red finishes, and paint colour can be matched to the customer's tractor on request. Blade size, mounting and hydraulic configuration are confirmed on enquiry.",
      mr: "फोटोमध्ये ट्रॅक्टरला बसवलेला दिसणारा, ट्रॅक्टरसाठी बनवलेला फ्रंट-माउंट डोझर अटॅचमेंट. हे अटॅचमेंट हिरव्या आणि लाल रंगात तयार केले जाते; विनंतीनुसार ग्राहकाच्या ट्रॅक्टरशी रंग जुळवता येतो. ब्लेडचा आकार, माउंटिंग आणि हायड्रॉलिक रचना चौकशीवर निश्चित केली जाते.",
      kn: "ಫೋಟೋಗಳಲ್ಲಿ ಟ್ರಾಕ್ಟರ್‌ಗೆ ಅಳವಡಿಸಿರುವಂತೆ ಕಾಣುವ, ಟ್ರಾಕ್ಟರ್‌ಗಳಿಗಾಗಿ ತಯಾರಿಸಿದ ಫ್ರಂಟ್-ಮೌಂಟ್ ಡೋಜರ್ ಅಟ್ಯಾಚ್‌ಮೆಂಟ್. ಇದನ್ನು ಹಸಿರು ಮತ್ತು ಕೆಂಪು ಬಣ್ಣಗಳಲ್ಲಿ ತಯಾರಿಸಲಾಗುತ್ತದೆ; ವಿನಂತಿಯ ಮೇರೆಗೆ ಗ್ರಾಹಕರ ಟ್ರಾಕ್ಟರ್‌ಗೆ ಬಣ್ಣ ಹೊಂದಿಸಬಹುದು. ಬ್ಲೇಡ್ ಗಾತ್ರ, ಮೌಂಟಿಂಗ್ ಮತ್ತು ಹೈಡ್ರಾಲಿಕ್ ರಚನೆ ವಿಚಾರಣೆಯಲ್ಲಿ ನಿಗದಿಯಾಗುತ್ತದೆ.",
    },
    applications: {
      en: "Land levelling\nSoil pushing\nFarm road and field preparation",
      mr: "जमीन सपाट करणे\nमाती हलवणे\nशेत रस्ते आणि शेत तयारी",
      kn: "ಜಮೀನು ಸಮತಟ್ಟು ಮಾಡುವುದು\nಮಣ್ಣು ಸಾಗಿಸುವುದು\nಕೃಷಿ ರಸ್ತೆ ಮತ್ತು ಜಮೀನು ಸಿದ್ಧತೆ",
    },
    customization: {
      en: "Paint colour and blade configuration can be discussed on enquiry.",
      mr: "चौकशीवर रंग आणि ब्लेडच्या रचनेवर चर्चा करता येते.",
      kn: "ವಿಚಾರಣೆಯಲ್ಲಿ ಬಣ್ಣ ಮತ್ತು ಬ್ಲೇಡ್ ರಚನೆಯ ಬಗ್ಗೆ ಚರ್ಚಿಸಬಹುದು.",
    },
    specs: [],
    quotation_only: true,
    featured: true,
    is_active: true,
    sort_order: 2,
    images: images("tractor-front-dozer", [
      ["primary.webp", "Green Sangram front dozer fitted to a tractor, three-quarter view"],
      ["red-variant.webp", "Red Sangram front dozer fitted to a tractor, side view"],
    ]),
    primary_image: "/images/products/tractor-front-dozer/primary.webp",
  },
  {
    id: 3,
    slug: "land-leveler",
    category_id: 2,
    category: categories[1],
    name: { en: "Tractor Land Leveler", mr: "ट्रॅक्टर लँड लेव्हलर", kn: "ಟ್ರಾಕ್ಟರ್ ಲ್ಯಾಂಡ್ ಲೆವೆಲರ್" },
    short_description: {
      en: "Rear-mounted levelling blade for grading and smoothing agricultural fields.",
      mr: "शेत जमीन सपाट करण्यासाठी ट्रॅक्टरच्या मागे बसविलेला रुंद लेव्हलिंग ब्लेड.",
      kn: "ಕೃಷಿ ಜಮೀನು ಸಮತಟ್ಟು ಮಾಡಲು ಟ್ರಾಕ್ಟರ್ ಹಿಂಭಾಗಕ್ಕೆ ಅಳವಡಿಸುವ ಅಗಲವಾದ ಲೆವೆಲಿಂಗ್ ಬ್ಲೇಡ್.",
    },
    description: {
      en: "A wide rear-mounted blade attachment for levelling and grading farm land, shown fitted to a tractor in the photographs. Blade width, hitch and colour are confirmed with the customer on enquiry.",
      mr: "फोटोमध्ये ट्रॅक्टरला बसवलेला दिसणारा, शेत जमीन सपाट आणि समप्रमाण करण्यासाठी मागील बाजूस बसविला जाणारा रुंद ब्लेड अटॅचमेंट. ब्लेडची रुंदी, हिच आणि रंग ग्राहकासोबत चौकशीवर निश्चित केले जातात.",
      kn: "ಫೋಟೋಗಳಲ್ಲಿ ಟ್ರಾಕ್ಟರ್‌ಗೆ ಅಳವಡಿಸಿರುವಂತೆ ಕಾಣುವ, ಜಮೀನನ್ನು ಸಮತಟ್ಟು ಮಾಡಲು ಹಿಂಭಾಗಕ್ಕೆ ಅಳವಡಿಸುವ ಅಗಲವಾದ ಬ್ಲೇಡ್ ಅಟ್ಯಾಚ್‌ಮೆಂಟ್. ಬ್ಲೇಡ್ ಅಗಲ, ಹಿಚ್ ಮತ್ತು ಬಣ್ಣವನ್ನು ಗ್ರಾಹಕರೊಂದಿಗೆ ವಿಚಾರಣೆಯಲ್ಲಿ ನಿಗದಿಪಡಿಸಲಾಗುತ್ತದೆ.",
    },
    applications: {
      en: "Field levelling\nLand grading\nSeedbed preparation support",
      mr: "शेत सपाट करणे\nजमीन समप्रमाण करणे\nबियाणे पेरणीसाठी जमीन तयार करणे",
      kn: "ಜಮೀನು ಸಮತಟ್ಟು ಮಾಡುವುದು\nಭೂಮಿ ಗ್ರೇಡಿಂಗ್\nಬಿತ್ತನೆಗೆ ಜಮೀನು ಸಿದ್ಧತೆ",
    },
    customization: {
      en: "Blade width, mounting and paint finish can be discussed on enquiry.",
      mr: "चौकशीवर ब्लेडची रुंदी, माउंटिंग आणि रंगावर चर्चा करता येते.",
      kn: "ವಿಚಾರಣೆಯಲ್ಲಿ ಬ್ಲೇಡ್ ಅಗಲ, ಮೌಂಟಿಂಗ್ ಮತ್ತು ಬಣ್ಣದ ಬಗ್ಗೆ ಚರ್ಚಿಸಬಹುದು.",
    },
    specs: [],
    quotation_only: true,
    featured: false,
    is_active: true,
    sort_order: 3,
    images: images("land-leveler", [
      ["primary.webp", "Green Sangram land leveler blade fitted behind a tractor"],
      ["rear-view.webp", "Rear view of the green land leveler blade on a tractor"],
    ]),
    primary_image: "/images/products/land-leveler/primary.webp",
  },
  {
    id: 4,
    slug: "tractor-cultivator",
    category_id: 3,
    category: categories[2],
    name: { en: "Tractor Cultivator", mr: "ट्रॅक्टर कल्टिव्हेटर", kn: "ಟ್ರಾಕ್ಟರ್ ಕಲ್ಟಿವೇಟರ್" },
    short_description: {
      en: "Rigid-frame tractor cultivator for soil preparation before sowing.",
      mr: "पेरणीपूर्वी जमीन तयार करण्यासाठी मजबूत फ्रेमचा ट्रॅक्टर कल्टिव्हेटर.",
      kn: "ಬಿತ್ತನೆಗೂ ಮೊದಲು ಮಣ್ಣು ಸಿದ್ಧಪಡಿಸಲು ಗಟ್ಟಿಯಾದ ಫ್ರೇಮ್‌ನ ಟ್ರಾಕ್ಟರ್ ಕಲ್ಟಿವೇಟರ್.",
    },
    description: {
      en: "A rigid-frame cultivator for breaking and preparing soil ahead of sowing, shown in orange and red finishes in the photographs. Number of tines, frame configuration and paint colour are confirmed on enquiry.",
      mr: "पेरणीपूर्वी माती भुसभुशीत करण्यासाठी आणि जमीन तयार करण्यासाठी मजबूत फ्रेमचा कल्टिव्हेटर; फोटोमध्ये नारिंगी आणि लाल रंगात दाखवला आहे. फळ्या (टायन्स) ची संख्या, फ्रेमची रचना आणि रंग चौकशीवर निश्चित केला जातो.",
      kn: "ಬಿತ್ತನೆಗೂ ಮೊದಲು ಮಣ್ಣನ್ನು ಸಡಿಲಿಸಿ ಜಮೀನು ಸಿದ್ಧಪಡಿಸಲು ಗಟ್ಟಿಯಾದ ಫ್ರೇಮ್‌ನ ಕಲ್ಟಿವೇಟರ್; ಫೋಟೋಗಳಲ್ಲಿ ಕಿತ್ತಳೆ ಮತ್ತು ಕೆಂಪು ಬಣ್ಣಗಳಲ್ಲಿ ತೋರಿಸಲಾಗಿದೆ. ಟೈನ್‌ಗಳ ಸಂಖ್ಯೆ, ಫ್ರೇಮ್ ರಚನೆ ಮತ್ತು ಬಣ್ಣ ವಿಚಾರಣೆಯಲ್ಲಿ ನಿಗದಿಯಾಗುತ್ತದೆ.",
    },
    applications: {
      en: "Primary tillage\nSoil loosening\nSeedbed preparation",
      mr: "प्राथमिक मशागत\nमाती भुसभुशीत करणे\nबियाणे वाफ्याची तयारी",
      kn: "ಪ್ರಾಥಮಿಕ ಉಳುಮೆ\nಮಣ್ಣು ಸಡಿಲಗೊಳಿಸುವುದು\nಬಿತ್ತನೆ ಪಾತಿ ಸಿದ್ಧತೆ",
    },
    customization: {
      en: "Tine count, frame size and paint colour can be discussed on enquiry.",
      mr: "चौकशीवर टायन्सची संख्या, फ्रेमचा आकार आणि रंगावर चर्चा करता येते.",
      kn: "ವಿಚಾರಣೆಯಲ್ಲಿ ಟೈನ್ ಸಂಖ್ಯೆ, ಫ್ರೇಮ್ ಗಾತ್ರ ಮತ್ತು ಬಣ್ಣದ ಬಗ್ಗೆ ಚರ್ಚಿಸಬಹುದು.",
    },
    specs: [],
    quotation_only: true,
    featured: true,
    is_active: true,
    sort_order: 4,
    images: images("tractor-cultivator", [
      ["primary.webp", "Red rigid-frame Sangram cultivator on the workshop yard"],
      ["closeup.webp", "Close-up of the orange Sangram cultivator tines and frame"],
      ["wrapped.webp", "Orange Sangram cultivator frame with protective wrapping"],
    ]),
    primary_image: "/images/products/tractor-cultivator/primary.webp",
  },
];

export const fallbackCategories = categories;

export const fallbackGallery: GalleryItem[] = fallbackProducts.flatMap((product, productIndex) =>
  product.images.map((image, imageIndex) => ({
    id: productIndex * 10 + imageIndex + 1,
    url: image.url,
    alt: image.alt,
    category: product.category?.slug ?? "products",
    is_active: true,
    sort_order: productIndex * 10 + imageIndex,
  })),
);
