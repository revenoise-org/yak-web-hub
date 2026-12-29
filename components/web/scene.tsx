import type { Scene as SceneName } from "@/lib/data/types";

/** Dibujos provisionales con los colores de la marca. Se cambian por fotos desde el editor. */
const N = "#3d2c5e", L = "#74b4b6", L1 = "#a9d3d4", L2 = "#4d9496", A = "#feddaa", T = "#f07d5e", E = "#ffffff", G = "#eef6f7", N2 = "#5a4783";

const scenes: Record<SceneName, React.ReactNode> = {
  sunrise: (
    <>
      <path fill={A} d="M0 0h1200v470H0z" />
      <circle cx="790" cy="450" r="150" fill={T} />
      <path fill={N2} d="M0 452c160-34 300-18 470-10s310-30 730 4v40H0z" />
      <path fill={L1} d="M0 476h1200v90H0z" /><path fill={L} d="M0 548h1200v150H0z" /><path fill={L2} d="M0 690h1200v210H0z" />
      <path fill={T} opacity=".75" d="M660 494h260v12H660zM700 526h180v12H700zM730 566h120v12H730zM752 612h76v12h-76z" />
      <g transform="translate(560)"><path fill={N} d="M330 900 452 520h52l96 380z" /><path stroke={A} strokeWidth="5" d="M441 556h74M429 592h96M414 640h122M395 700h157M370 780h199" />
      <path fill={N} d="M446 470h8v60h-8zM500 470h8v60h-8zM424 476l54-46 54 46z" /></g>
    </>
  ),
  lagoon: (
    <>
      <path fill={G} d="M0 0h1200v300H0z" /><path fill={E} d="M140 120h230a34 34 0 0 1 0 60H140a30 30 0 0 1 0-60zM820 80h200a28 28 0 0 1 0 52H820a26 26 0 0 1 0-52z" />
      <path fill={N2} d="M0 300c220-40 380-14 600-22s380-20 600 14v24H0z" />
      <path fill={E} d="M0 314h1200v60H0z" opacity=".7" /><path fill={L1} d="M0 350c300 30 700-26 1200 14v110H0z" /><path fill={L} d="M0 460c360-34 760 44 1200-6v220H0z" /><path fill={L2} d="M0 650c420 50 780-40 1200 10v240H0z" />
      <path fill={N} d="M1200 560H760v26h440z" /><path fill={N} d="M790 586h12v80h-12zM930 586h12v96h-12zM1080 586h12v110h-12zM770 470h8v92h-8zM880 470h8v92h-8z" /><path fill={T} d="m734 476 95-66 95 66z" />
      <path fill={N} d="M300 560c60 26 150 26 214 0-16 40-46 50-106 50s-94-12-108-50z" /><path fill={A} d="M404 420v132h-86zM416 440v112h70z" />
    </>
  ),
  night: (
    <>
      <path fill={N} d="M0 0h1200v900H0z" /><circle cx="930" cy="190" r="74" fill={A} /><path fill={N2} d="M0 520c260-40 460-6 700-16s320-22 500 8v90H0z" />
      <path fill={L2} d="M0 590h1200v310H0z" /><path fill={A} opacity=".7" d="M850 616h160v10H850zM880 650h100v10H880zM904 690h52v10h-52z" />
      <path fill="none" stroke={L1} strokeWidth="5" d="M0 210c200 150 420 150 610 30M0 330c180 110 360 100 520-10" />
      {[[70, 256], [170, 304], [280, 326], [390, 318], [500, 284], [60, 362], [160, 398], [270, 406], [380, 382]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="13" fill={A} />)}
      <path fill={T} d="M0 740h620v160H0z" /><path fill={A} d="M0 740h620v18H0z" />
      {[110, 270, 430].map((x, i) => <path key={x} fill={[L, G, L1][i]} d={`M${x} 740v-60a42 42 0 0 1 84 0v60zM${x + 42} 628a34 34 0 1 1 .1 0z`} />)}
    </>
  ),
  room: (
    <>
      <path fill={G} d="M0 0h1200v700H0z" /><path fill={A} d="M0 700h1200v200H0z" />
      <path fill={L} d="M700 130h380v330H700z" /><path fill={A} d="M700 130h380v130H700z" /><circle cx="960" cy="250" r="52" fill={T} /><path fill={L} d="M700 256h380v204H700z" /><path fill="none" stroke={N} strokeWidth="14" d="M700 130h380v330H700zM890 130v330" />
      <path fill={N} d="M90 180h20v620H90zM570 180h20v620h-20zM100 390h480v24H100zM100 700h480v24H100z" />
      <path fill={E} d="M112 340h456v50H112zM112 646h456v54H112z" /><path fill={T} d="M260 330h308v60H260z" /><path fill={L} d="M260 636h308v64H260z" /><path fill={A} d="M124 310h110v36H124zM124 614h110v38H124z" />
      <path stroke={N} strokeWidth="10" d="M620 330v470M680 330v470M620 420h60M620 510h60M620 600h60M620 690h60" />
    </>
  ),
  table: (
    <>
      <path fill={T} d="M0 0h1200v900H0z" /><path fill={A} d="M0 610h1200v290H0z" transform="rotate(-6 600 750)" />
      <circle cx="430" cy="470" r="250" fill={E} /><circle cx="430" cy="470" r="186" fill={G} />
      <path fill={A} d="M300 470a130 130 0 0 1 260 0z" /><path fill={L} d="M318 486h224c-6 60-50 100-112 100s-106-40-112-100z" /><circle cx="390" cy="430" r="26" fill={T} /><circle cx="462" cy="420" r="20" fill={N} />
      <circle cx="880" cy="300" r="120" fill={N} /><circle cx="880" cy="300" r="94" fill={L} /><circle cx="916" cy="270" r="36" fill={A} /><path stroke={E} strokeWidth="12" d="m850 330 120-150" />
      <path fill={N} d="M770 560h14v210h-14zM750 480h54v90h-54zM860 560h14v210h-14zM852 470h30v110h-30z" />
    </>
  ),
  paddle: (
    <>
      <path fill={T} d="M0 0h1200v380H0z" /><circle cx="330" cy="360" r="130" fill={A} /><path fill={N2} d="M0 366c240-30 420-10 640-16s340-16 560 6v30H0z" />
      <path fill={L1} d="M0 380h1200v110H0z" /><path fill={L} d="M0 470h1200v200H0z" /><path fill={L2} d="M0 650h1200v250H0z" />
      <path fill={A} opacity=".8" d="M220 404h220v12H220zM260 440h140v12H260z" />
      <path fill={E} d="M560 690c90-30 370-30 470 0-90 34-380 34-470 0z" /><path fill={N} d="M770 680l14-150 30-6 26 156h-22l-18-96-10 96zM776 420c26-14 52 0 54 30l-6 90h-46zM806 412a34 34 0 1 1 .1 0z" /><path stroke={N} strokeWidth="12" strokeLinecap="round" d="M820 450l70 50M900 400l-6 300M790 450l104 0" />
    </>
  ),
};

export function Scene({ name }: { name: SceneName }) {
  return <svg aria-hidden viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">{scenes[name]}</svg>;
}
