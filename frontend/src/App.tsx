import { useCallback, useEffect, useRef, useState } from "react";
import { EventsOn, EventsOff } from "../wailsjs/runtime";
import { GetBuildType } from "../wailsjs/go/main/App";
// import { Tabs, TabList, Tab, TabPanel } from "react-tabs";
import whipCrack from "./assets/whip-crack.wav";
import marbleDrop from "./assets/marble-drop.wav";

import "react-tabs/style/react-tabs.css";
import "./App.css";

// const rtf1 = new Intl.RelativeTimeFormat("en", { style: "short" });
// const snd = new Audio(
//   "data:audio/wav;base64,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qJrx4KOQjahZxWbcZgztj2c49nKmkId44S71j0c8eV9yDK6uPRzx5X18eDvjvQ6yKo9ZSS6l//8elePK/Lf//IInrOF/FvDoADYAGBMGb7FtErm5MXMlmPAJQVgWta7Zx2go+8xJ0UiCb8LHHdftWyLJE0QIAIsI+UbXu67dZMjmgDGCGl1H+vpF4NSDckSIkk7Vd+sxEhBQMRU8j/12UIRhzSaUdQ+rQU5kGeFxm+hb1oh6pWWmv3uvmReDl0UnvtapVaIzo1jZbf/pD6ElLqSX+rUmOQNpJFa/r+sa4e/pBlAABoAAAAA3CUgShLdGIxsY7AUABPRrgCABdDuQ5GC7DqPQCgbbJUAoRSUj+NIEig0YfyWUho1VBBBA//uQZB4ABZx5zfMakeAAAAmwAAAAF5F3P0w9GtAAACfAAAAAwLhMDmAYWMgVEG1U0FIGCBgXBXAtfMH10000EEEEEECUBYln03TTTdNBDZopopYvrTTdNa325mImNg3TTPV9q3pmY0xoO6bv3r00y+IDGid/9aaaZTGMuj9mpu9Mpio1dXrr5HERTZSmqU36A3CumzN/9Robv/Xx4v9ijkSRSNLQhAWumap82WRSBUqXStV/YcS+XVLnSS+WLDroqArFkMEsAS+eWmrUzrO0oEmE40RlMZ5+ODIkAyKAGUwZ3mVKmcamcJnMW26MRPgUw6j+LkhyHGVGYjSUUKNpuJUQoOIAyDvEyG8S5yfK6dhZc0Tx1KI/gviKL6qvvFs1+bWtaz58uUNnryq6kt5RzOCkPWlVqVX2a/EEBUdU1KrXLf40GoiiFXK///qpoiDXrOgqDR38JB0bw7SoL+ZB9o1RCkQjQ2CBYZKd/+VJxZRRZlqSkKiws0WFxUyCwsKiMy7hUVFhIaCrNQsKkTIsLivwKKigsj8XYlwt/WKi2N4d//uQRCSAAjURNIHpMZBGYiaQPSYyAAABLAAAAAAAACWAAAAApUF/Mg+0aohSIRobBAsMlO//Kk4soosy1JSFRYWaLC4qZBYWFRGZdwqKiwkNBVmoWFSJkWFxX4FFRQWR+LsS4W/rFRb/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////VEFHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAU291bmRib3kuZGUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMjAwNGh0dHA6Ly93d3cuc291bmRib3kuZGUAAAAAAAAAACU=",
// );
const agroTimerAudio = new Audio(whipCrack);
agroTimerAudio.volume = 0.3;
const siteTimerAudio = new Audio(marbleDrop);
siteTimerAudio.volume = 0.2;

async function isDevMode() {
  const buildType = await GetBuildType();
  return buildType === "dev";
}

var agroTimerDelta: number = 999;
var siteTimerDelta: number = 999;
var autoRemoveDelay: number = 99999;

isDevMode().then((isDev) => {
  if (isDev) {
    console.log("Running in development environment");
    agroTimerDelta = 5;
    siteTimerDelta = 5;
    autoRemoveDelay = 2 * 1000;
  } else {
    console.log("Running in production environment");
    agroTimerDelta = 60;
    siteTimerDelta = 430;
    autoRemoveDelay = 30 * 1000;
  }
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
  // const now = new Date();
  // const delta: number = Math.floor((endTime.getTime() - now.getTime()) / 1000);
  // const msg = rtf1.format(delta, "seconds");

  const callback = useCallback(
    (time: number) => {
      const now = new Date();
      // const delta: number = Math.round((endTime.getTime() - now.getTime()) / 10) / 100;
      const delta: number = (endTime.getTime() - now.getTime()) / 1000;
      // const msg = rtf1.format(delta, "seconds");
      const msg = `${delta < 0 ? (0).toFixed(2) : delta.toFixed(2)}`.padStart(6, " ");
      spanRef.current!.innerText = msg;
      if (delta >= 0) {
        ref.current = requestAnimationFrame(callback);
      } else {
        snd.currentTime = 0;
        snd.play();
        if (reset) reset();
        else spanRef.current!.innerText = "Done";
        if (removeOnFinish && remove) setTimeout(() => remove(), autoRemoveDelay);
      }
    },
    [endTime],
  );

  useEffect(() => {
    ref.current = requestAnimationFrame(callback);
    return () => cancelAnimationFrame(ref.current);
  }, [ref, callback]);

  return <span ref={spanRef} className="timer" onClick={remove}></span>;
}

function App() {
  const [agroTimer, setAgroTimer] = useState<JSX.Element | null>(null);
  const [siteTimers, setSiteTimers] = useState<JSX.Element[]>([]);
  // const refButton = useRef<HTMLInputElement>(null);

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
      {/* <Tabs defaultIndex={0} onSelect={(index) => console.log(index)}>
        <TabList>
          <Tab>Agro Timer</Tab>
        </TabList>
        <TabPanel>
          <div id="agro-timer">
            <input type="button" value="Start/Reset" className="styled" onClick={reset} />
            <input type="button" value="Stop" className="styled" onClick={stop} />
            {button}
          </div>
        </TabPanel>
        <TabPanel></TabPanel>
      </Tabs> */}
      <div id="agro-timer">
        <div>Agro Timer</div>
        <input type="button" value="Start/Reset" className="styled" onClick={resetAgroTimer} />
        {/* <input type="button" value="Stop" className="styled" onClick={stopAgroTimer} /> */}
        <>{agroTimer}</>
      </div>
      <div id="site-timer">
        <div>Site Timer</div>
        <input type="button" value="Mark" className="styled" onClick={markSiteTimer} />
        <>{siteTimers}</>
      </div>
    </div>
  );
}

export default App;
