// ページ全体の背景に、画面下に固定したドット絵の山並みを2層で敷く。
// 奥の山は大きく薄く、手前の山は小さく濃く。本文より後ろに置く。
export function MountainBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      {/* 奥の山並み */}
      <div className="absolute inset-x-0 bottom-0 h-[34svh] bg-[url('/images/mountains.png')] bg-[length:auto_100%] bg-[position:30%_bottom] bg-repeat-x opacity-35 [image-rendering:pixelated]" />
      {/* 手前の山並み */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-[url('/images/mountains.png')] bg-[length:auto_100%] bg-bottom bg-repeat-x opacity-80 [image-rendering:pixelated] sm:h-44" />
    </div>
  );
}
