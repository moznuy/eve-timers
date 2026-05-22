import { useCallback, useEffect, useRef, useState } from "react";
import { EventsOn, EventsOff } from "../wailsjs/runtime";
import { GetConfig } from "../wailsjs/go/main/App";
import whipCrack from "./assets/whip-crack.wav";
import marbleDrop from "./assets/marble-drop.wav";

import "react-tabs/style/react-tabs.css";
import "./App.css";

const agroTimerAudio = new Audio(whipCrack);
agroTimerAudio.volume = 0.3;
const siteTimerAudio = new Audio(marbleDrop);
siteTimerAudio.volume = 0.2;

// async function isDevMode() {
//   const buildType = await GetBuildType();
//   return buildType === "dev";
// }

var agroTimerDelta: number = 999;
var siteTimerDelta: number = 999;
var autoRemoveDelay: number = 99999;
var paused: boolean = false;

// isDevMode().then((isDev) => {
//   if (isDev) {
//     console.log("Running in development environment");
//     agroTimerDelta = 3;
//     siteTimerDelta = 5;
//     autoRemoveDelay = 2 * 1000;
//   } else {
//     console.log("Running in production environment");
//     agroTimerDelta = 60;
//     siteTimerDelta = 430;
//     autoRemoveDelay = 30 * 1000;
//   }
// });

GetConfig().then((config) => {
  agroTimerDelta = config.agroTimerDelta;
  siteTimerDelta = config.siteTimerDelta;
  autoRemoveDelay = config.autoRemoveDelay;
});

function Timer({
  endTime,
  snd,
  reset,
  remove,
  removeOnFinish = false,
}: {
  endTime: Date;
  snd: HTMLAudioElement;
  reset?: () => void;
  remove?: () => void;
  removeOnFinish?: boolean;
}) {
  const ref = useRef<number>(0);
  const spanRef = useRef<HTMLSpanElement>(null);
  const [deletion, setDeletion] = useState(false);

  const callback = useCallback(
    (time: number) => {
      const now = new Date();
      var delta: number = (endTime.getTime() - now.getTime()) / 1000;
      if (paused) {
        delta = 85;
      }
      const minutes = Math.max(Math.floor(delta / 60), 0);
      const seconds = Math.max(delta - minutes * 60, 0);
      const minutesMsg = `${minutes}`.padStart(1, " ");
      const secondsMsg = `${seconds.toFixed(1)}`.padStart(4, "0");
      const msg = `${minutesMsg}m ${secondsMsg}s`;
      spanRef.current!.innerText = msg;
      if (delta >= 0) {
        ref.current = requestAnimationFrame(callback);
      } else {
        snd.currentTime = 0;
        snd.play();
        if (reset) reset();
        else spanRef.current!.innerText = "Done".padStart(6, " ").padEnd(8, " ");
        if (removeOnFinish && remove) {
          setTimeout(() => remove(), autoRemoveDelay);
          const animTimeout = Math.max(autoRemoveDelay - 500, 0);
          setTimeout(() => setDeletion(true), animTimeout);
        }
      }
    },
    [endTime, setDeletion],
  );

  useEffect(() => {
    ref.current = requestAnimationFrame(callback);
    return () => cancelAnimationFrame(ref.current);
  }, [ref, callback]);

  return <span ref={spanRef} className={deletion ? "timer out" : "timer in"} onClick={remove}></span>;
}

function App() {
  const [agroTimer, setAgroTimer] = useState<JSX.Element | null>(null);
  const [siteTimers, setSiteTimers] = useState<JSX.Element[]>([]);

  const stopAgroTimer = useCallback(() => {
    setAgroTimer(null);
  }, [setAgroTimer]);
  const resetAgroTimer = useCallback(() => {
    const now = new Date();
    now.setSeconds(now.getSeconds() + agroTimerDelta);
    setAgroTimer(<Timer endTime={now} reset={resetAgroTimer} snd={agroTimerAudio} remove={stopAgroTimer} />);
  }, [setAgroTimer]);

  useEffect(() => {
    EventsOn("agroKey", resetAgroTimer);
    EventsOn("siteKey", markSiteTimer);
    return () => {
      EventsOff("agroKey");
      EventsOff("siteKey");
    };
  }, []);

  const removeSiteTimer = useCallback(
    (key: string) => setSiteTimers((old) => old.filter((timer) => timer.key !== key)),
    [setSiteTimers],
  );

  const markSiteTimer = useCallback(() => {
    const now = new Date();
    const id = now.toISOString();
    now.setSeconds(now.getSeconds() + siteTimerDelta);
    setSiteTimers((old) => [
      ...old,
      <Timer key={id} endTime={now} snd={siteTimerAudio} remove={removeSiteTimer.bind(undefined, id)} removeOnFinish />,
    ]);
  }, [setSiteTimers, removeSiteTimer]);

  return (
    <div id="App">
      <div className="timers" id="agro-timer">
        <div className="title" title="Keybind: Ctrl Enter">
          Agro Timer
        </div>
        <input type="button" value="Start/Reset" className="styled" onClick={resetAgroTimer} />
        <div className="timer-container">{agroTimer}</div>
      </div>
      <hr />
      <div className="timers" id="site-timer">
        <div className="title" title="Keybind: Ctrl +">
          Site Timer
        </div>
        <input type="button" value="Mark" className="styled" onClick={markSiteTimer} />
        <div className="timer-container">{siteTimers}</div>
      </div>
    </div>
  );
}

export default App;
