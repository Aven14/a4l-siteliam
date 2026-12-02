type IconName =
  | "search"
  | "close"
  | "menu"
  | "left"
  | "right"
  | "plus"
  | "trash"
  | "upload"
  | "check"
  | "car"
  | "lock";

const paths: Record<IconName, string> = {
  search: "M10.5 3a7.5 7.5 0 1 0 4.7 13.3L20 21m-4.8-4.7A7.5 7.5 0 1 0 10.5 3Z",
  close: "M5 5l14 14M19 5 5 19",
  menu: "M4 7h16M4 12h16M4 17h16",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  plus: "M12 5v14M5 12h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  upload: "M12 16V4m0 0L7 9m5-5 5 5M4 20h16",
  check: "M4 12.5 9 18 20 6",
  car: "M3 13l2-5.5A2 2 0 0 1 6.9 6h10.2a2 2 0 0 1 1.9 1.5L21 13v5h-3m-12 0H3v-5Zm0 0h18M7 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5Zm7 3.5v3",
};

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export default function Icon({ name, size = 18, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  );
}
