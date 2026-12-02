import type { Metadata } from "next";
import type { ReactNode } from "react";
import "katex/dist/katex.min.css";
import SiteNav from "@/components/SiteNav";
import Tex from "@/components/Tex";

export const metadata: Metadata = {
  title: "algorithms · rishaan jain",
  description: "Quant and trading research projects, with the math written out.",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h3 className="text-[10px] uppercase tracking-widest text-gray-400 dark:text-gray-600 mb-3">{title}</h3>
      <div className="space-y-4 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{children}</div>
    </section>
  );
}

function Project({ id, index, name, tagline, tags, children }: { id: string; index: string; name: string; tagline: string; tags: string[]; children: ReactNode }) {
  return (
    <article id={id} className="scroll-mt-16 border-t border-gray-200 dark:border-gray-800 pt-12 mt-16 first:mt-10">
      <p className="text-[10px] uppercase tracking-widest text-gray-400 dark:text-gray-600 font-[family-name:var(--font-geist-mono)]">{index}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-black dark:text-white">{name}</h2>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-500">{tagline}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {tags.map(t => (
          <span key={t} className="rounded-md bg-gray-100 dark:bg-gray-900 px-2 py-0.5 text-[11px] text-gray-500 font-[family-name:var(--font-geist-mono)]">{t}</span>
        ))}
      </div>
      {children}
    </article>
  );
}

const B = ({ children }: { children: ReactNode }) => <strong className="font-medium text-black dark:text-white">{children}</strong>;
const C = ({ children }: { children: ReactNode }) => <code className="rounded bg-gray-100 dark:bg-gray-900 px-1 py-0.5 text-[12px] font-[family-name:var(--font-geist-mono)]">{children}</code>;

export default function AlgorithmsPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-black px-5 py-10 font-[family-name:var(--font-geist-sans)]">
      <div className="mx-auto max-w-2xl">
        <SiteNav showHome showEmail={false} />

        <header className="mt-14">
          <h1 className="text-3xl font-semibold tracking-[-0.05em] text-black dark:text-white">algorithms</h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-500">
            Trading research and control systems I&apos;ve built, with the math written out.
          </p>
          <nav className="mt-6 flex flex-col gap-1.5 text-sm">
            <a href="#kalshi-weather" className="nav-link w-fit">01 · Kalshi weather market trader</a>
            <a href="#trench-bot" className="nav-link w-fit">02 · trench-bot: meme coin quant research</a>
            <a href="#turret-shooter" className="nav-link w-fit">03 · PID turret shooter (FRC)</a>
            <a href="#pid-playground" className="nav-link w-fit">04 · PID Playground</a>
          </nav>
        </header>

        {/* ─────────────────────────── KALSHI ─────────────────────────── */}
        <Project
          id="kalshi-weather"
          index="01"
          name="Kalshi weather market trader"
          tagline="Pricing daily-high-temperature contracts from weather models and live airport observations, then checking whether the market's prices leave an edge after fees."
          tags={["python", "numpy", "kalshi api", "open-meteo", "metar", "walk-forward"]}
        >
          <Section title="The market">
            <p>
              Kalshi lists a contract each day on the official high temperature at San Francisco airport (series <C>KXHIGHTSFO</C>), split
              into buckets like 64–65°F. A YES share pays $1 if the high lands in that bucket and $0 otherwise, so its price is the
              market&apos;s implied probability. Settlement uses the NWS climate report for SFO, so I backtest against the same number,
              pulled from years of history via the Iowa Environmental Mesonet.
            </p>
          </Section>

          <Section title="Forecast model">
            <p>
              The daily high <Tex>{"H"}</Tex> is modeled as a linear blend of what the global models (GFS + ECMWF) and the
              high-resolution HRRR predicted about 24 hours earlier, plus what the airport has already observed that day:
            </p>
            <Tex block>{String.raw`\hat{H} = a + b\,F_{\text{global}} + c\,F_{\text{HRRR}} + d\,M_t + e\,T_t, \qquad H = \hat{H} + \varepsilon,\;\; \varepsilon \sim \mathcal{N}(0, \sigma^2)`}</Tex>
            <p>
              Here <Tex>{"M_t"}</Tex> is the maximum temperature observed so far and <Tex>{"T_t"}</Tex> the current temperature, read from
              KSFO METAR reports at 0.1°C precision (the T-group) plus the 6-hour max groups. Coefficients are fit by least squares
              separately for each entry hour, because a 9am snapshot carries very different information than a 4pm one.
            </p>
            <p>
              The high can&apos;t end below what has already happened, so the distribution is truncated at the observed max <Tex>{"m"}</Tex>.
              The probability of a bucket <Tex>{"[\\ell, u]"}</Tex> is then:
            </p>
            <Tex block>{String.raw`q_{[\ell,u]} = \frac{\Phi\!\left(\frac{u + \frac12 - \hat H}{\sigma}\right) - \Phi\!\left(\frac{\max(\ell,\, m) - \frac12 - \hat H}{\sigma}\right)}{1 - \Phi\!\left(\frac{m - \frac12 - \hat H}{\sigma}\right)}`}</Tex>
            <p>
              The <Tex>{"\\pm\\tfrac12"}</Tex> terms are a continuity correction, since settlement is a whole number of degrees.
            </p>
          </Section>

          <Section title="Edge after fees">
            <p>Kalshi charges a taker fee that is largest for contracts near 50¢, rounded up to the cent (so ~1¢ even on a 1¢ contract):</p>
            <Tex block>{String.raw`\text{fee}(p) = \frac{\left\lceil 100 \cdot 0.07\, p\,(1-p) \right\rceil}{100}`}</Tex>
            <p>A trade is taken only if the model&apos;s probability beats the price by more than a minimum edge <Tex>{"\\delta"}</Tex> once fees are paid:</p>
            <Tex block>{String.raw`\text{buy YES if } q - p_{\text{ask}} - \text{fee}(p_{\text{ask}}) \ge \delta, \qquad \text{buy NO if } (1-q) - (1-p_{\text{bid}}) - \text{fee}(1-p_{\text{bid}}) \ge \delta`}</Tex>
            <p>Each trade&apos;s P&amp;L is simply</p>
            <Tex block>{String.raw`\pi = \mathbb{1}[\text{YES settles}] - p - \text{fee}(p).`}</Tex>
          </Section>

          <Section title="No hindsight">
            <p>
              The easiest way to fool yourself in weather trading is to use a forecast you wouldn&apos;t actually have had. So the backtest
              is strictly <B>walk-forward</B>: forecasts come from Open-Meteo&apos;s <em>previous runs</em> archive (what the model said ~24h
              before, not the latest run), only METARs published before the entry time count, and the regression for day <Tex>{"d"}</Tex> is
              fit only on days <Tex>{"< d"}</Tex>. The same-day HRRR run is shown live for context but deliberately left out of the model,
              because its history can&apos;t be backtested honestly.
            </p>
          </Section>

          <Section title="The late-day long-shot fade">
            <p>
              The more robust finding wasn&apos;t a forecast edge but a behavioral one. By 4pm local the day&apos;s high has usually
              happened, yet cheap buckets that are almost certainly dead keep trading at a few cents. The rule, fixed before looking at results:
            </p>
            <Tex block>{String.raw`\text{at 16{:}00 local: } \; 0.03 \le p_{\text{ask}} \le 0.20 \;\wedge\; p_{\text{ask}} - p_{\text{bid}} \ge 0.02 \;\Longrightarrow\; \text{post sell YES at } s = p_{\text{ask}} - 0.01`}</Tex>
            <p>
              Posting a resting order makes us the best ask, and weather series charge no maker fee. Fills are scored on <B>real Kalshi
              trade history</B>: an order counts as filled only if a later taker actually bought YES at or above <Tex>{"s"}</Tex>. Held to
              settlement, a filled contract earns
            </p>
            <Tex block>{String.raw`\pi = \begin{cases} s & \text{long shot misses} \\ -(1-s) & \text{long shot hits} \end{cases} \qquad \Rightarrow \qquad \text{break-even hit rate} = s`}</Tex>
            <p>
              Since makers get picked off by informed takers, I also measure <B>adverse selection</B>: how often the long shot came true on
              filled orders versus unfilled ones. The rule was run across 13 cities (SF plus 12 out-of-sample cities it was never tuned on),
              split into older/newer halves, and the taker version held up in both halves of a 68-day sample.
            </p>
          </Section>

          <Section title="Now">
            <p>
              A scheduled job logs, every hour, the orders the maker rule <em>would</em> post in whichever cities are at 4pm, then settles them
              each morning against real fills. It never touches an account: it&apos;s a forward test to see if the backtest survives contact
              with new data.
            </p>
          </Section>
        </Project>

        {/* ─────────────────────────── TRENCH-BOT ─────────────────────────── */}
        <Project
          id="trench-bot"
          index="02"
          name="trench-bot: meme coin quant research"
          tagline="A zero-dependency research engine for pump.fun launches: bonding-curve math, an agent-based market simulator, a Markov chain fitted on real launches, XGBoost with purged walk-forward, and a self-tuning live paper trader."
          tags={["typescript", "node 22", "solana rpc", "xgboost", "monte carlo", "markov chains"]}
        >
          <Section title="Bonding-curve math">
            <p>
              Every pump.fun coin starts on a constant-product curve over <em>virtual</em> reserves: 30 vSOL and 1.073B vTokens. Price is
              their ratio, and every trade preserves the product:
            </p>
            <Tex block>{String.raw`x \cdot y = k, \qquad P = \frac{x}{y}, \qquad \text{MCAP} = P \cdot 10^9`}</Tex>
            <p>Spending <Tex>{"\\Delta x"}</Tex> SOL with venue fee <Tex>{"f"}</Tex> (1.25% on the curve, 0.3% after migration) returns</p>
            <Tex block>{String.raw`\Delta y = y - \frac{k}{x + (1-f)\,\Delta x}, \qquad \text{and selling } \Delta y \text{ returns } (1-f)\left(x - \frac{k}{y + \Delta y}\right)`}</Tex>
            <p>
              Sells are also capped by the <em>real</em> SOL in the pool. Once 793.1M tokens are sold (~85 real SOL), the coin migrates to an
              AMM at the same price. Every strategy fills against this exact math, with latency, failed transactions and fees, so slippage
              is modeled, not assumed.
            </p>
          </Section>

          <Section title="Three ways to generate markets">
            <p>
              <B>Agent-based simulator.</B> Launches are populated by a dev, bundles, hidden insiders, wash bots, block-0 snipers and a
              FOMO / profit-taking crowd. Each launch secretly draws an archetype from <C>dud</C>, <C>quick_rug</C>, <C>pump_dump</C>,{" "}
              <C>fader</C>, <C>slow_rug</C>, <C>migrator</C>, <C>runner</C>, and strategies have to tell them apart from the trade stream alone.
            </p>
            <p>
              <B>Markov chain on real data.</B> Recorded launches are cut into 5-second steps, each labeled with one of 9 states (7 return
              buckets from ≤−30% to ≥+30%, <em>dead</em>, <em>dormant</em>). Transitions are counted separately per age phase{" "}
              <Tex>{"a"}</Tex> × market-cap band <Tex>{"b"}</Tex>, since a $5k coin at 10s doesn&apos;t behave like a $50k coin at 10 minutes:
            </p>
            <Tex block>{String.raw`\hat{P}_{ij}^{(a,b)} = \frac{N_{ij}^{(a,b)}}{\sum_{j'} N_{ij'}^{(a,b)}}, \qquad s_{t+1} \sim \hat{P}^{(a_t,\, b_t)}_{s_t,\,\cdot}`}</Tex>
            <p>
              Each state stores real samples of (return, trade count, SOL volume), and the walk is turned back into actual curve swaps so
              the same engine and filters run on it.
            </p>
            <p>
              <B>Real recordings.</B> A recorder subscribes to the pump.fun program logs over a Solana RPC websocket and decodes{" "}
              <C>CreateEvent</C>, <C>TradeEvent</C> and <C>CompleteEvent</C> directly: about 25 launches a minute, no paid API.
            </p>
          </Section>

          <Section title="Strategies & features">
            <p>
              From the raw trade stream the engine rebuilds what a trader&apos;s terminal shows: holders, top-10 concentration, dev %, dev
              sold %, early-buyer %, 60-second buy ratio, unique buyers and drawdown from ATH. A rule strategy like{" "}
              <C>wait_and_confirm</C> is a conjunction of filters on those features, e.g.
            </p>
            <Tex block>{String.raw`60\text{s} \le \text{age} \le 600\text{s} \;\wedge\; \text{holders} \ge 25 \;\wedge\; \text{top10} \le 30\% \;\wedge\; \text{dev} \le 5\% \;\wedge\; \frac{\text{buys}_{60}}{\text{buys}_{60} + \text{sells}_{60}} \ge 0.58`}</Tex>
            <p>with laddered take-profits, a stop-loss and a trailing stop on the way out.</p>
          </Section>

          <Section title="Statistics that don't lie">
            <p>
              Meme coin returns are fat-tailed: one 20× runner can make a losing strategy look brilliant. So expected value per trade is
              reported with a <B>bootstrap 95% confidence interval</B> (<Tex>{"B = 2000"}</Tex> resamples) instead of a single mean:
            </p>
            <Tex block>{String.raw`\bar{\pi}^{*(b)} = \frac{1}{n}\sum_{i=1}^{n} \pi_{I_i^{(b)}}, \quad I_i^{(b)} \sim \text{Unif}\{1..n\}, \qquad \text{CI}_{95} = \left[\bar{\pi}^*_{(2.5\%)},\; \bar{\pi}^*_{(97.5\%)}\right]`}</Tex>
          </Section>

          <Section title="XGBoost with purged walk-forward">
            <p>
              Each recorded launch is snapshotted every 15 seconds into 22 features, using only data up to that second. Each snapshot is
              labeled by <em>simulating a real trade</em> entered at that moment with the ML exit policy, latency and fees, so the model
              learns &ldquo;would this have been profitable&rdquo;, not &ldquo;did price go up&rdquo;.
            </p>
            <p>
              Validation is purged walk-forward: launches are ordered by creation time, the training window expands, and any training launch
              whose outcome wasn&apos;t known before the test block starts is dropped:
            </p>
            <Tex block>{String.raw`\mathcal{D}^{\text{train}}_k = \{\, \ell : t^{\text{end}}_\ell < t^{\text{start}}_{\text{test},k} \,\}`}</Tex>
            <p>
              Early stopping and the probability threshold come from a validation slice inside each training window. The saved model is
              then evaluated in pure TypeScript (matching XGBoost to ~3×10⁻⁷), so it runs in the same engine as every rule strategy.
            </p>
          </Section>

          <Section title="Self-tuning live paper trader">
            <p>
              Live mode runs every strategy on every new launch in real time, each with its own 1 SOL paper wallet sizing trades at 10% of
              equity. After a 45-minute test phase, a worker re-tunes every 20 minutes: ~45 parameter variants are ranked on the older 65% of
              launches and the top 8 re-tested on the newest 35%. A variant is adopted only if
            </p>
            <Tex block>{String.raw`\text{PnL}_{\text{older }65\%}(\theta) > 0 \;\wedge\; \text{PnL}_{\text{newest }35\%}(\theta) > 0,`}</Tex>
            <p>
              otherwise the strategy is <B>paused</B>. There&apos;s no point trading without an edge shown on data the tuner didn&apos;t pick
              from. XGBoost retrains hourly and is hot-swapped in only if its out-of-sample PnL is positive over at least 20 trades.
            </p>
          </Section>

          <Section title="Copy trading, and an honest negative">
            <p>
              The copy trader only scores trades a copier could actually have copied (no dev coins, nothing in the first 3 seconds, no dust,
              3+ coins per wallet), and shrinks wallets with few coins so one lucky trade doesn&apos;t top the list:
            </p>
            <Tex block>{String.raw`\text{score}(w) = \frac{\sum_{c} \text{PnL}_{w,c}}{n_w + 3}`}</Tex>
            <p>
              Validation scores wallets on older launches, copies the top <Tex>{"k"}</Tex> on newer ones, and compares against copying{" "}
              <Tex>{"k"}</Tex> random wallets. First result on 1,980 launches: every <Tex>{"k"}</Tex> from 10 to 100 lost money out of sample,
              even with instant copying. The top wallets lost less than random ones, but over a few hours most &ldquo;smart money&rdquo; is
              just lucky across 3–4 coins. So the bot only copies while that test passes.
            </p>
          </Section>
        </Project>

        {/* ─────────────────────────── TURRET ─────────────────────────── */}
        <Project
          id="turret-shooter"
          index="03"
          name="PID turret shooter (FRC)"
          tagline="Vision-guided turret and flywheel for an FRC robot: AprilTag trigonometry for range, a proportional visual servo for aim, and PID + feedforward velocity control for the shooter wheel."
          tags={["java", "wpilib", "ctre phoenix 6", "limelight", "pid", "motion magic"]}
        >
          <Section title="Range from one angle">
            <p>
              A Limelight camera, mounted at height <Tex>{"h_c"}</Tex> and tilted up by <Tex>{"\\alpha = 10^\\circ"}</Tex>, sees an AprilTag at
              known height <Tex>{"h_t"}</Tex>. The camera reports the tag&apos;s vertical offset <Tex>{"t_y"}</Tex> from the crosshair, so the
              total elevation angle to the tag is <Tex>{"\\alpha + t_y"}</Tex>. That makes a right triangle whose opposite side is the height
              difference, so the horizontal distance falls out of a tangent:
            </p>
            <Tex block>{String.raw`\tan(\alpha + t_y) = \frac{h_t - h_c}{d_{\text{tag}}} \quad\Longrightarrow\quad d_{\text{hub}} = \frac{h_t - h_c}{\tan(\alpha + t_y)} + 0.597\,\text{m}`}</Tex>
            <p>
              The tag sits on the face of the hub, so 0.597 m is added to reach the hub&apos;s center, which is where the ball actually needs to
              go. Any reading where <Tex>{"\\tan(\\alpha + t_y) \\le 0"}</Tex> (tag at or below the lens) is rejected rather than producing a
              negative or infinite distance.
            </p>
          </Section>

          <Section title="Aiming: proportional visual servo">
            <p>
              The horizontal offset <Tex>{"t_x"}</Tex> is the turret&apos;s error. Rather than converting it to an absolute angle, the turret
              drives straight off the camera error, a P-controller with a deadband and an output clamp:
            </p>
            <Tex block>{String.raw`u = \begin{cases} 0 & |t_x| \le 1^\circ \\ \operatorname{clamp}\!\left(K_p\, t_x,\; -0.15,\; 0.15\right) & \text{otherwise} \end{cases}, \qquad K_p = 0.008\ \tfrac{\text{duty}}{\text{deg}}`}</Tex>
            <p>
              The deadband stops it hunting around the target, and the 15% clamp keeps it slow enough that the camera never loses the tag
              mid-swing. Output is forced to zero if the turret is already at a travel limit and the command would push further, so it can
              never wind up its wiring harness.
            </p>
          </Section>

          <Section title="Position mode: Motion Magic">
            <p>
              For commanded angles the turret uses the motor controller&apos;s onboard PID with a trapezoidal motion profile (Motion
              Magic). The setpoint is clamped to measured soft limits, and the profile caps velocity and acceleration so the PID only has to
              correct small tracking errors:
            </p>
            <Tex block>{String.raw`u(t) = K_p\, e(t) + K_i \int_0^t e(\tau)\,d\tau + K_d\,\frac{de}{dt}, \qquad e = \theta_{\text{profile}}(t) - \theta`}</Tex>
            <p>
              Motion is blocked entirely until the absolute encoder is connected and an operator has zeroed the turret while disabled and
              physically centered: no guessed zero at boot.
            </p>
          </Section>

          <Section title="Flywheel: PID + feedforward">
            <p>
              Distance maps to wheel speed through a measured shot table, linearly interpolated between points and refusing to extrapolate
              outside them:
            </p>
            <Tex block>{String.raw`\omega^*(d) = \omega_i + \frac{d - d_i}{d_{i+1} - d_i}\,(\omega_{i+1} - \omega_i), \qquad d_i \le d \le d_{i+1}`}</Tex>
            <p>
              The direct-drive Kraken then tracks <Tex>{"\\omega^*"}</Tex> with voltage-based velocity control. Feedforward does most of the
              work and feedback cleans up the rest:
            </p>
            <Tex block>{String.raw`V = \underbrace{k_S\,\operatorname{sgn}(\omega^*) + k_V\,\omega^*}_{\text{feedforward}} + \underbrace{k_P\, e + k_I \!\int\! e\,dt + k_D\,\dot e}_{\text{feedback}}, \qquad e = \omega^* - \omega`}</Tex>
            <p>
              With <Tex>{"k_V \\approx 0.0956\\ \\text{V/RPS}"}</Tex>, 3,000 RPM (50 RPS) needs about 4.78 V from feedforward alone. All gains
              are live-tunable from the dashboard, and edits that are negative or non-finite are rejected.
            </p>
          </Section>

          <Section title="When to fire">
            <p>
              The feeder only releases a ball once the wheel has been inside the velocity tolerance for several consecutive 20 ms control
              cycles, not just one lucky sample:
            </p>
            <Tex block>{String.raw`\text{ready} \iff \bigwedge_{k=0}^{N-1} \big|\,\omega_{t-k} - \omega^*\big| \le \epsilon`}</Tex>
            <p>
              Small vision updates to the target speed don&apos;t reset that counter, so a jittery distance estimate can&apos;t keep the
              robot from ever shooting.
            </p>
          </Section>
        </Project>

        {/* ─────────────────────────── PID PLAYGROUND ─────────────────────────── */}
        <Project
          id="pid-playground"
          index="04"
          name="PID Playground"
          tagline="A single-file, no-install simulator that teaches FRC students PID and CTRE Motion Magic: 12 levels where each one can only be beaten by the gain it teaches, a fault-diagnosis mode, and a sandbox that runs real DC-motor physics."
          tags={["javascript", "canvas", "physics sim", "control theory", "zero dependencies"]}
        >
          <Section title="The controller">
            <p>
              Every level runs the same loop, with gains named after Phoenix 6 so the instincts carry straight over to a Talon FX. Feedback
              terms react to error; feedforward terms predict the voltage the mechanism needs before any error exists:
            </p>
            <Tex block>{String.raw`V = \underbrace{k_P\,e + k_I\!\int\! e\,dt + k_D\,\frac{de}{dt}}_{\text{feedback}} \;+\; \underbrace{k_G\cos\theta + k_S\operatorname{sgn}(e) + k_V\,\omega}_{\text{feedforward}}, \qquad |V| \le 12`}</Tex>
            <p>
              The integral is clamped (anti-windup) and the derivative is a raw finite difference <Tex>{"(e_k - e_{k-1})/\\Delta t"}</Tex>, on
              purpose: that&apos;s exactly what makes the noisy-encoder level teach that <Tex>{"k_D"}</Tex> amplifies noise.
            </p>
          </Section>

          <Section title="Arm physics">
            <p>The arm is a damped pendulum driven by the controller, integrated with semi-implicit Euler at the frame rate:</p>
            <Tex block>{String.raw`J\,\ddot\theta = V - g_0\cos\theta - b\,\dot\theta, \qquad \omega_{k+1} = \omega_k + \ddot\theta\,\Delta t,\quad \theta_{k+1} = \theta_k + \omega_{k+1}\,\Delta t`}</Tex>
            <p>
              The target is 60°, deliberately not 90°. At vertical <Tex>{"\\cos\\theta = 0"}</Tex>, so gravity vanishes exactly at the setpoint
              and the whole steady-state-error lesson disappears with it. Below vertical, pure <Tex>{"k_P"}</Tex> settles where its push equals
              gravity, leaving a permanent gap:
            </p>
            <Tex block>{String.raw`k_P\,e_{ss} = g_0\cos\theta_{ss} \;\Rightarrow\; e_{ss} = \frac{g_0\cos\theta_{ss}}{k_P} \neq 0, \qquad \text{unless } k_G = g_0`}</Tex>
            <p>
              Other levels layer on what real hardware does: quantized + noisy encoders, stiction (the arm won&apos;t move until{" "}
              <Tex>{"|V - g_0\\cos\\theta|"}</Tex> clears a threshold), a battery that sags from 12 V to 7 V past an output threshold, a game
              piece that multiplies the load by 2.5× mid-run, and a defender shoving the arm every 1.5 s.
            </p>
          </Section>

          <Section title="Motion Magic">
            <p>
              Step commands rail the motor, so one level unlocks a trapezoidal profile: the setpoint itself accelerates at <Tex>{"a"}</Tex>,
              cruises at <Tex>{"v_c"}</Tex>, and starts braking exactly when it must to stop on target:
            </p>
            <Tex block>{String.raw`v_{\text{want}} = \operatorname{sgn}(r)\,\min\!\left(v_c,\; \sqrt{2a\,|r|}\right), \qquad |\Delta v| \le a\,\Delta t, \qquad r = \theta^* - \theta_{\text{profile}}`}</Tex>
            <p>The PID then tracks the moving profile point instead of a cliff.</p>
          </Section>

          <Section title="Flywheel: why kP can't hold a speed">
            <p>The flywheel is a first-order lag with gain <Tex>{"K"}</Tex> (RPM per volt) and time constant <Tex>{"\\tau"}</Tex>:</p>
            <Tex block>{String.raw`\tau\,\dot\omega = K V - \omega \quad\Rightarrow\quad \omega_{ss} = K V`}</Tex>
            <p>
              Holding a speed needs a constant voltage <Tex>{"V = \\omega^*/K"}</Tex>, but proportional control only outputs voltage while there
              is error. With P alone, <Tex>{"\\omega_{ss} = \\frac{K k_P}{1 + K k_P}\\,\\omega^*"}</Tex>, which is always short. Feedforward
              supplies it directly: with <Tex>{"K = 415"}</Tex> RPM/V, 4000 RPM needs 9.64 V, so the ideal{" "}
              <Tex>{"k_V = 2.41"}</Tex> V per 1000 RPM. The rapid-fire level then knocks ~350 RPM off per shot, so recovery time becomes cycle time.
            </p>
          </Section>

          <Section title="Sandbox: real SI units">
            <p>
              The sandbox drops the tuned units and simulates an actual mechanism (arm or elevator, motor model and count, gear ratio, mass,
              length or drum radius) on the standard brushed-DC torque curve, where back-EMF falls linearly with speed:
            </p>
            <Tex block>{String.raw`\tau_{\text{mech}} = N \cdot r \cdot \eta \cdot \tau_{\text{stall}}\left(\frac{V}{12} - \frac{r\,\omega}{\omega_{\text{free}}}\right)`}</Tex>
            <p>Solving for the voltage that exactly cancels gravity gives each student&apos;s ideal feedforward from first principles:</p>
            <Tex block>{String.raw`k_G = \frac{12\, m\, g\, L}{\tau_{\text{stall}}\, N\, r\, \eta}, \qquad k_V = \frac{12\, r}{\omega_{\text{free}}}`}</Tex>
            <p>
              Typing a name into the assignment box seeds a deterministic generator, so every student gets a different mechanism and the same
              name always rebuilds the same one. With every gain at zero the motor gets exactly 0 V and the elevator falls at the terminal
              velocity where back-EMF braking balances gravity, a property the test suite asserts across 40 random mechanisms.
            </p>
          </Section>

          <Section title="Making it honest">
            <p>
              An Advanced panel adds a discrete control rate (200 / 50 Hz), sensor transport delay <Tex>{"y_k = \\theta_{k - d} + n_k"}</Tex>,
              noise, stiction and gearbox backlash, where the load only follows once the slack is taken up:
            </p>
            <Tex block>{String.raw`\theta_{\text{load}} \leftarrow \begin{cases} \theta_m - \tfrac{\beta}{2} & \theta_m - \theta_{\text{load}} > \tfrac{\beta}{2} \\ \theta_m + \tfrac{\beta}{2} & \theta_{\text{load}} - \theta_m > \tfrac{\beta}{2} \\ \theta_{\text{load}} & \text{otherwise} \end{cases}`}</Tex>
            <p>
              Sweeping <Tex>{"k_P \\times k_D"}</Tex> on the same arm, the share of gain pairs that work drops from 45.7% (ideal) to 14.4% (50 Hz loop)
              to 1.9% (plus delay, noise, backlash, stiction), a window about 24× smaller. Delay is the worst offender: a derivative acting
              on stale measurements pumps energy in rather than damping it.
            </p>
          </Section>

          <Section title="Verified winnable">
            <p>
              Node scripts mirror the simulation exactly and brute-force candidate tunings against every level, asserting each one is
              winnable <em>and</em> winnable by the intended gain. A level with no winners is a bug.
            </p>
          </Section>
        </Project>

        <p className="mt-20 mb-6 text-[11px] text-gray-400 dark:text-gray-600">
          Research and paper trading only. Nothing here is financial advice.
        </p>
      </div>
    </main>
  );
}
