interface TextInputProps {
  label: string;
  onChange: (text: string) => void;
}

export function TextInput(props: TextInputProps) {

  return (
      <input
          type="text"
          placeholder={props.label}
          className="w-full rounded-xl border border-white/20 bg-black/40 px-4 py-3 text-base text-neutral-100 placeholder:text-neutral-400 backdrop-blur-md transition focus:border-green-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500/70"
          onChange={(e) => props.onChange(e.target.value)}
      />
  )
}