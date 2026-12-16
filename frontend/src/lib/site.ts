export const siteConfig = {
  name: "Sangram Automobiles",
  altName: "Sangram Agro Engineering",
  phoneDisplay: "+91 86693 71998",
  phoneE164: "+918669371998",
  whatsappNumber: "918669371998",
  email: "Shivgadikar1998@gmail.com",
  instagram: "https://www.instagram.com/sangram_agro_engineering/",
  address: {
    line1: "Jat–Vijaypur Road, Muchandi",
    line2: "Taluka Jat, District Sangli, Maharashtra, India",
    full: "Jat–Vijaypur Road, Muchandi, Taluka Jat, District Sangli, Maharashtra, India",
  },
  regions: ["Maharashtra", "Karnataka"],
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Muchandi%2C%20Taluka%20Jat%2C%20Sangli%2C%20Maharashtra",
} as const;

export function whatsappLink(message: string): string {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function telLink(): string {
  return `tel:${siteConfig.phoneE164}`;
}

export function mailtoLink(): string {
  return `mailto:${siteConfig.email}`;
}
