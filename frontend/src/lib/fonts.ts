import { Fraunces, Manrope, Noto_Sans_Devanagari, Noto_Sans_Kannada } from "next/font/google";

export const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--font-devanagari",
  display: "swap",
});

export const notoKannada = Noto_Sans_Kannada({
  subsets: ["kannada", "latin"],
  variable: "--font-kannada",
  display: "swap",
});

export const fontVariables = [
  fraunces.variable,
  manrope.variable,
  notoDevanagari.variable,
  notoKannada.variable,
].join(" ");
