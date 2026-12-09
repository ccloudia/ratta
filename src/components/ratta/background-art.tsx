import Image from "next/image"

import { cn } from "@/lib/utils"

/*
 * Decorative background art. Two compositions, both measured from 1280×832
 * Figma frames:
 *
 * `writing`: print disc + "Rättelser" paper texture, anchored bottom-right.
 *   Everything is expressed relative to one square box (the disc's 780px
 *   box), so the group scales with the viewport as a unit and the texture
 *   keeps the design's proportions and its place on the disc:
 *   - box size: 780/1280 of the viewport width, or 780/832 of its height,
 *     whichever is larger, so it fills like the design on wide and tall screens
 *   - box hangs off the corner by 319/780 (x) and 357/780 (y) of its size
 *   - texture: left 72, top 235, 542×557 inside the box, two layers at 40%,
 *     the whole scan fitted to that box as in Figma ("image 6" and "image 7")
 *
 * `results`: an offset-print strip down the right edge and a faded print-text
 *   scan on the left ("Resultat – Chat"). Sizes scale with viewport height
 *   (1px of the frame = 100/832 vh), so both stay in proportion to the card.
 *   - offset print: 512×832 box flush top-right (7px past the edge), the scan
 *     at 243.75% width shifted left 21.95%, multiplied onto the page
 *   - print text: 542×557 box at left -96, top 216, at 60% × 70% opacity,
 *     the scan at full width, 152.47% height, shifted up 13.51%
 */
export function BackgroundArt({ variant = "writing", className }: { variant?: "writing" | "results"; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none fixed inset-0 overflow-hidden", className)}>
      {variant === "writing" ? <WritingArt /> : <ResultsArt />}
    </div>
  )
}

function WritingArt() {
  return (
    <div className="absolute right-0 bottom-0 aspect-square w-[max(60.9375vw,93.75vh)] translate-x-[40.897%] translate-y-[45.769%]">
      <div className="absolute inset-0 rotate-60">
        <Image
          src="/art/print-disc.png"
          alt=""
          fill
          sizes="max(61vw, 94vh)"
          // Largest Contentful Paint on both screens: fetch it right away.
          loading="eager"
          fetchPriority="high"
          className="object-cover"
        />
      </div>
      {[0, 1].map((layer) => (
        <div
          key={layer}
          className="absolute top-[30.128%] left-[9.231%] h-[71.41%] w-[69.487%] opacity-40"
        >
          <Image
            src="/art/paper-texture.png"
            alt=""
            fill
            sizes="max(43vw, 67vh)"
            className="object-fill"
          />
        </div>
      ))}
    </div>
  )
}

function ResultsArt() {
  return (
    <>
      <div className="absolute top-0 right-[-0.841vh] h-[100vh] w-[61.538vh] overflow-hidden mix-blend-multiply">
        <Image
          src="/art/offset-print.png"
          alt=""
          width={1344}
          height={896}
          sizes="150vh"
          loading="eager"
          fetchPriority="high"
          className="absolute top-0 left-[-21.95%] h-full w-[243.75%] max-w-none"
        />
      </div>
      <div className="absolute top-[25.962vh] left-[-11.538vh] h-[66.947vh] w-[65.144vh] overflow-hidden opacity-42">
        <Image
          src="/art/print-text.png"
          alt=""
          width={656}
          height={1027}
          sizes="66vh"
          className="absolute top-[-13.51%] left-0 h-[152.47%] w-full max-w-none"
        />
      </div>
    </>
  )
}
