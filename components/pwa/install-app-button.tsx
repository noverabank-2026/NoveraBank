"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallAppButton() {
  const [promptEvent,setPromptEvent]=useState<BeforeInstallPromptEvent|null>(null);

  useEffect(()=>{
    const handler=(event:Event)=>{
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt",handler);

    return()=>window.removeEventListener("beforeinstallprompt",handler);
  },[]);

  if(!promptEvent) return null;

  return(
    <button
      type="button"
      onClick={async()=>{
        await promptEvent.prompt();
        await promptEvent.userChoice;
        setPromptEvent(null);
      }}
      className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
    >
      <Download className="h-4 w-4"/>
      Install App
    </button>
  );
}
