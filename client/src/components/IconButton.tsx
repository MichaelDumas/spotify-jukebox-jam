import type {ReactNode} from "react";

export interface IconButtonProps {
  icon: ReactNode;
  ariaLabel: string;
  onClick: () => void;
  disabled?: boolean;
}

export function IconButton(props: IconButtonProps) {

  return (
      <button
          className="rounded-md p-2.5 border border-transparent text-center text-sm text-white transition-all hover:shadow-lg focus:bg-green-900 focus:shadow-none hover:bg-green-600 active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none w-full h-full"
          type="button"
          aria-label={props.ariaLabel}
          onClick={props.onClick}
          disabled={props.disabled}
      >
        {props.icon}
      </button>
  )
}