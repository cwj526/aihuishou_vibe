import { useLayoutEffect, useRef, type ReactNode } from "react";
import "./frame.css";

export function IPhone17Frame({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const device = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = stage.current!,
      phone = device.current!;
    function fit() {
      if (!phone.offsetWidth || getComputedStyle(phone).position !== "absolute")
        return;
      const gutter = 32;
      const scale = Math.min(
        1,
        (host.clientWidth - gutter) / phone.offsetWidth,
        (host.clientHeight - gutter) / phone.offsetHeight,
      );
      phone.style.setProperty("--scale", String(Math.max(0.01, scale)));
    }
    const observer = new ResizeObserver(fit);
    observer.observe(host);
    observer.observe(phone);
    fit();
    return () => observer.disconnect();
  }, []);
  return (
    <div className="device-stage" ref={stage}>
      <div ref={device} className="device-body">
        <div className="device-screen">
          <div className="device-status" aria-hidden="true">
            <b>9:41</b>
            <i />
            <svg viewBox="0 0 77 18">
              <g fill="currentColor">
                <rect x="0" y="11" width="3.5" height="5" rx="1" />
                <rect x="5" y="8" width="3.5" height="8" rx="1" />
                <rect x="10" y="5" width="3.5" height="11" rx="1" />
                <rect x="15" y="2" width="3.5" height="14" rx="1" />
              </g>
              <path
                d="M25 6q8-8 16 0m-13 3q5-5 10 0m-7 3q2-2 4 0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <rect
                x="48"
                y="3"
                width="24"
                height="12"
                rx="3.5"
                fill="none"
                stroke="currentColor"
                strokeOpacity=".5"
              />
              <rect x="50" y="5" width="20" height="8" rx="2" />
              <path d="M74 7q3 2 0 4" fill="#888" />
            </svg>
          </div>
          {children}
          <div className="gesture-area" aria-hidden="true">
            <i />
          </div>
        </div>
      </div>
    </div>
  );
}
