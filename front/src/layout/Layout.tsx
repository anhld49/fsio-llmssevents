import {
  Code,
  Database,
  MessageCircleQuestion,
  MessagesSquare,
  Settings,
  Smile,
  Sparkles,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Link, useLocation } from "react-router-dom";

export function Layout({ children = <></> }: { children: React.ReactNode }) {
  return (
    <div className="grid h-screen w-full pl-[56px]">
      <Sidebar />
      {children}
    </div>
  );
}

export function MainContent({
  children = <></>,
  config = <Config />,
}: {
  children?: React.ReactNode;
  config?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <Header config={config} />
      <main className="grid flex-1 gap-4 overflow-auto p-4 md:grid-cols-2 lg:grid-cols-3">
        <div
          className="relative hidden flex-col items-start gap-8 md:flex"
          x-chunk="dashboard-03-chunk-0"
        >
          <form className="grid w-full items-start gap-6">{config}</form>
        </div>
        {children}
      </main>
      <div />
    </div>
  );
}

export function ContentContainer({
  children = <></>,
}: {
  children?: React.ReactNode;
}) {
  return (
    <div className="relative flex h-full min-h-[50vh] flex-col rounded-xl bg-muted/50 p-4 lg:col-span-2">
      {children}
    </div>
  );
}

function Header({ config = <Config /> }: { config?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-10 flex h-[57px] items-center gap-1 border-b bg-background px-4">
      <h1 className="text-xl font-semibold">AI Playground</h1>
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Settings className="size-4" />
            <span className="sr-only">About</span>
          </Button>
        </DrawerTrigger>
        <DrawerContent className="max-h-[80vh]">
          <div className="grid w-full items-start gap-6 overflow-auto p-4 pt-0 select-text">
            {config}
          </div>
        </DrawerContent>
      </Drawer>
    </header>
  );
}

export function Config({
  title = "About",
  description = <></>,
}: {
  title?: string;
  description?: React.ReactNode;
}) {
  return (
    <fieldset className="grid gap-6 rounded-lg border p-4">
      <legend className="-ml-1 px-1 text-sm font-medium">{title}</legend>
      {description}
    </fieldset>
  );
}

function Sidebar() {
  const buttonDetails = [
    {
      icon: <Smile className="size-5" />,
      label: "Emojify",
      paths: ["/completion", "/", ""],
    },
    {
      icon: <MessagesSquare className="size-5" />,
      label: "Chat",
      paths: ["/chat", "/chatbot"],
    },
    {
      icon: <MessageCircleQuestion className="size-5" />,
      label: "ClimateQ&A",
      paths: ["/rag"],
    },
    {
      icon: <Wrench className="size-5" />,
      label: "Tools",
      paths: ["/llm-with-tools"],
    },
    {
      icon: <Code className="size-5" />,
      label: "Code",
      paths: ["/code"],
    },
    {
      icon: <Database className="size-5" />,
      label: "Talk to data",
      paths: ["/talk-to-data"],
    },
  ];

  const location = useLocation();

  return (
    <aside className="inset-y fixed left-0 z-20 flex h-full flex-col border-r">
      <div className="border-b p-2">
        <Link to={"/"}>
          <Button variant="outline" size="icon" aria-label="Home">
            <Sparkles className="size-5 fill-foreground" />
          </Button>
        </Link>
      </div>
      <nav className={`grid gap-1 p-2`}>
        {buttonDetails.map(({ icon, label, paths }, index) => (
          <Tooltip key={index}>
            <TooltipTrigger asChild>
              <Link to={(paths ?? ["/"])[0]}>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={label}
                  className={`$rounded-lg ${paths?.includes(location.pathname) ? "bg-muted" : ""}`}
                >
                  {icon}
                </Button>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={5}>
              {label}
            </TooltipContent>
          </Tooltip>
        ))}
      </nav>
    </aside>
  );
}
