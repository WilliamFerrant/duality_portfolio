import { InkCanvas } from "./InkCanvas";

export function YinYangArtwork() {
  return (
    <div className="artwork-shell" data-artwork>
      <InkCanvas />
      <span className="sr-only">
        An irregular black and white Yin-Yang painted with layered Sumi-e brushwork
      </span>
    </div>
  );
}
