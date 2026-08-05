import type { Product } from "@/data/catalog";
import iphoneImg from "@/assets/tile-iphone.jpg";
import androidImg from "@/assets/tile-android.jpg";
import macImg from "@/assets/tile-mac.jpg";
import switchImg from "@/assets/tile-switch.jpg";
import tabletImg from "@/assets/tile-tablet.jpg";
import cameraImg from "@/assets/tile-camera.jpg";
import whiskyImg from "@/assets/tile-whisky.jpg";
import watchImg from "@/assets/tile-watch.jpg";

export const tileImages: Record<string, string> = {
  iphone: iphoneImg,
  android: androidImg,
  apple: macImg,
  consoles: switchImg,
  tablets: tabletImg,
  cameras: cameraImg,
  whisky: whiskyImg,
  watches: watchImg,
  "smart-watches": watchImg,
  audio: androidImg,
  appliances: macImg,
};

export function productImage(product: Product) {
  return tileImages[product.sub] ?? iphoneImg;
}
