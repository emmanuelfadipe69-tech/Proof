const labels = {
  apple: 'Editorial bar chart comparing Apple revenue categories and profit',
  search: 'Editorial diagram of a browser default and search revenue network',
  vaccine: 'Editorial diagram of randomised vaccine and placebo trial groups',
  volkswagen: 'Editorial diagram contrasting a laboratory emissions test with road driving',
  ozone: 'Editorial diagram of the stratospheric ozone layer absorbing ultraviolet radiation',
};

function AppleArtwork() {
  return (
    <>
      <rect width="640" height="360" fill="#154675" />
      <text x="42" y="58" fill="#b9e9f3" fontSize="18" fontWeight="700" letterSpacing="3">FISCAL Q1 · 2025</text>
      <text x="42" y="104" fill="#ffffff" fontSize="34" fontWeight="800">Revenue is not the whole story.</text>
      <rect x="48" y="238" width="74" height="58" rx="5" fill="#b9e9f3" />
      <rect x="142" y="190" width="74" height="106" rx="5" fill="#ffffff" />
      <rect x="236" y="218" width="74" height="78" rx="5" fill="#9fc8e8" />
      <rect x="330" y="146" width="74" height="150" rx="5" fill="#e4e1f5" />
      <rect x="424" y="112" width="74" height="184" rx="5" fill="#b9e9f3" />
      <path d="M48 306H590" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" />
      <text x="48" y="334" fill="#ffffff" fontSize="16">iPhone</text>
      <text x="142" y="334" fill="#ffffff" fontSize="16">Mac</text>
      <text x="236" y="334" fill="#ffffff" fontSize="16">iPad</text>
      <text x="330" y="334" fill="#ffffff" fontSize="16">Wearables</text>
      <text x="424" y="334" fill="#ffffff" fontSize="16">Services</text>
      <rect x="500" y="54" width="96" height="66" rx="8" fill="#ffffff" fillOpacity="0.12" />
      <text x="516" y="82" fill="#b9e9f3" fontSize="14">NET INCOME</text>
      <text x="516" y="105" fill="#ffffff" fontSize="22" fontWeight="800">$36.33B</text>
    </>
  );
}

function SearchArtwork() {
  return (
    <>
      <rect width="640" height="360" fill="#eaf5fc" />
      <rect x="42" y="42" width="556" height="276" rx="18" fill="#ffffff" stroke="#9fc8e8" strokeWidth="2" />
      <rect x="42" y="42" width="556" height="48" rx="18" fill="#154675" />
      <circle cx="70" cy="66" r="6" fill="#b9e9f3" />
      <circle cx="90" cy="66" r="6" fill="#e4e1f5" />
      <circle cx="110" cy="66" r="6" fill="#ffffff" />
      <rect x="76" y="122" width="310" height="48" rx="24" fill="#f1f8ff" stroke="#9fc8e8" strokeWidth="2" />
      <circle cx="103" cy="146" r="10" fill="none" stroke="#1c5b9e" strokeWidth="3" />
      <path d="M111 154l10 10" stroke="#1c5b9e" strokeWidth="3" strokeLinecap="round" />
      <text x="136" y="153" fill="#154675" fontSize="18">Default search</text>
      <rect x="418" y="122" width="142" height="48" rx="24" fill="#1c5b9e" />
      <text x="442" y="153" fill="#ffffff" fontSize="17" fontWeight="700">Revenue share</text>
      <path d="M386 146H418" stroke="#1c5b9e" strokeWidth="3" strokeDasharray="6 6" />
      <path d="M76 222H560" stroke="#9fc8e8" strokeWidth="2" />
      <circle cx="122" cy="222" r="18" fill="#b9e9f3" />
      <circle cx="230" cy="222" r="18" fill="#e4e1f5" />
      <circle cx="338" cy="222" r="18" fill="#9fc8e8" />
      <circle cx="446" cy="222" r="18" fill="#b9e9f3" />
      <path d="M140 222H212M248 222H320M356 222H428" stroke="#154675" strokeWidth="3" />
      <text x="76" y="278" fill="#154675" fontSize="18" fontWeight="700">DEFAULT PLACEMENT → DISTRIBUTION VALUE</text>
      <text x="424" y="278" fill="#1c5b9e" fontSize="22" fontWeight="800">$20B est.</text>
    </>
  );
}

function VaccineArtwork() {
  const vaccineDots = Array.from({ length: 12 }, (_, index) => ({ x: 92 + (index % 4) * 30, y: 116 + Math.floor(index / 4) * 30 }));
  const placeboDots = Array.from({ length: 12 }, (_, index) => ({ x: 390 + (index % 4) * 30, y: 116 + Math.floor(index / 4) * 30 }));
  return (
    <>
      <rect width="640" height="360" fill="#f8fcff" />
      <text x="42" y="54" fill="#154675" fontSize="18" fontWeight="700" letterSpacing="2">RANDOMISED · PLACEBO-CONTROLLED</text>
      <text x="42" y="94" fill="#154675" fontSize="30" fontWeight="800">A defined endpoint, not a guarantee.</text>
      <rect x="52" y="122" width="230" height="142" rx="14" fill="#e4f3fb" />
      <rect x="350" y="122" width="230" height="142" rx="14" fill="#f0f2f5" />
      {vaccineDots.map((dot, index) => <circle key={`v-${index}`} cx={dot.x} cy={dot.y} r="9" fill="#1c5b9e" />)}
      {placeboDots.map((dot, index) => <circle key={`p-${index}`} cx={dot.x} cy={dot.y} r="9" fill="#9aaaba" />)}
      <text x="76" y="294" fill="#154675" fontSize="18" fontWeight="700">VACCINE · 8 CASES</text>
      <text x="374" y="294" fill="#465e79" fontSize="18" fontWeight="700">PLACEBO · 162 CASES</text>
      <path d="M302 192H338" stroke="#1c5b9e" strokeWidth="3" strokeDasharray="5 5" />
      <text x="42" y="334" fill="#465e79" fontSize="16">Primary endpoint: laboratory-confirmed COVID-19</text>
    </>
  );
}

function VolkswagenArtwork() {
  return (
    <>
      <rect width="640" height="360" fill="#154675" />
      <text x="42" y="56" fill="#b9e9f3" fontSize="18" fontWeight="700" letterSpacing="2">TWO CONDITIONS · TWO RESULTS</text>
      <rect x="42" y="88" width="260" height="198" rx="14" fill="#ffffff" />
      <rect x="338" y="88" width="260" height="198" rx="14" fill="#e4e1f5" />
      <text x="66" y="124" fill="#154675" fontSize="20" fontWeight="800">LAB TEST</text>
      <text x="362" y="124" fill="#154675" fontSize="20" fontWeight="800">NORMAL DRIVING</text>
      <path d="M82 208H254" stroke="#1c5b9e" strokeWidth="5" strokeLinecap="round" />
      <path d="M98 188l18 20-18 20M142 188l18 20-18 20M186 188l18 20-18 20M230 188l18 20-18 20" fill="none" stroke="#1c5b9e" strokeWidth="4" />
      <circle cx="168" cy="164" r="24" fill="#b9e9f3" stroke="#1c5b9e" strokeWidth="3" />
      <text x="66" y="254" fill="#465e79" fontSize="17">Specified drive cycle</text>
      <path d="M376 232C420 164 458 270 502 190S574 166 584 210" fill="none" stroke="#1c5b9e" strokeWidth="5" strokeLinecap="round" />
      <path d="M378 254H580" stroke="#9fc8e8" strokeWidth="3" strokeDasharray="14 12" />
      <text x="362" y="282" fill="#465e79" fontSize="17">Emissions controls reduced</text>
      <text x="42" y="330" fill="#ffffff" fontSize="18">The regulatory record connects the test condition to the consequence.</text>
    </>
  );
}

function OzoneArtwork() {
  return (
    <>
      <rect width="640" height="360" fill="#eaf5fc" />
      <circle cx="320" cy="356" r="250" fill="#9fc8e8" />
      <circle cx="320" cy="356" r="196" fill="#b9e9f3" />
      <circle cx="320" cy="356" r="142" fill="#f8fcff" />
      <path d="M70 180Q320 22 570 180" fill="none" stroke="#154675" strokeWidth="5" strokeDasharray="12 10" />
      <path d="M110 180Q320 62 530 180" fill="none" stroke="#1c5b9e" strokeWidth="4" />
      <text x="42" y="54" fill="#154675" fontSize="18" fontWeight="700" letterSpacing="2">STRATOSPHERIC SHIELD</text>
      <text x="42" y="94" fill="#154675" fontSize="30" fontWeight="800">Recovery, with conditions.</text>
      <path d="M104 124l24-34 24 34M166 124l24-34 24 34M228 124l24-34 24 34" fill="none" stroke="#e4e1f5" strokeWidth="5" strokeLinecap="round" />
      <text x="366" y="126" fill="#154675" fontSize="18" fontWeight="700">UVB absorbed</text>
      <text x="366" y="154" fill="#465e79" fontSize="16">Montreal Protocol</text>
      <text x="366" y="180" fill="#465e79" fontSize="16">Continued monitoring</text>
      <text x="42" y="334" fill="#154675" fontSize="17">2040 · most of the world   /   2045 · Arctic   /   2066 · Antarctic</text>
    </>
  );
}

export default function ShowcaseArtwork({ variant, title }) {
  const label = labels[variant] || title;
  return (
    <svg
      className="showcase-artwork"
      viewBox="0 0 640 360"
      role="img"
      aria-label={label}
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <title>{label}</title>
      {variant === 'apple' && <AppleArtwork />}
      {variant === 'search' && <SearchArtwork />}
      {variant === 'vaccine' && <VaccineArtwork />}
      {variant === 'volkswagen' && <VolkswagenArtwork />}
      {variant === 'ozone' && <OzoneArtwork />}
    </svg>
  );
}
